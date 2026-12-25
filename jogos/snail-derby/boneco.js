// The clay puppet. Every snail is a sheet of parts (pecas.js) bent by a mesh: the foot ripples from tail to head, the neck bends,
// shell, eyes and hat hang on springs. Springs run at 120 Hz; the POSE is only refreshed 12 times a second, like stop motion.
const Boneco = (() => {
  'use strict';
  const CW = 640, CH = 520, OX = 110, CHAO = 440, TIC = 1 / 12, H120 = 1 / 120, D = 0.5, COL = 24, LIN = 14, folhas = {}, vivos = new Set();
  let cv, gl, prog, loc, vbo, ok = false; const dados = new Float32Array(6 * 7 * 6000); let n = 0;
  const VS = 'attribute vec2 p;attribute vec2 u;attribute vec3 k;uniform vec2 r;varying vec2 v;varying vec3 q;void main(){v=u;q=k;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);}';
  // q.x light, q.y across a stalk (-1..1), q.z alpha. The tiny wobble is the "boil" of real stop motion
  const FS = 'precision mediump float;uniform sampler2D t;uniform float s;varying vec2 v;varying vec3 q;void main(){vec2 w=v+vec2(sin(v.y*37.+s*3.),cos(v.x*61.+s*5.))*vec2(.0007,.0016);vec4 c=texture2D(t,w);float l=q.x*(1.-.42*q.y*q.y)*(1.+.02*sin(s*7.+v.x*23.+v.y*17.));gl_FragColor=vec4(c.rgb*l,c.a)*q.z;}';
  function iniciar() {
    cv = document.createElement('canvas'); cv.width = CW * 3; cv.height = CH * 3; montar();
    cv.addEventListener?.('webglcontextlost', (e) => { e.preventDefault(); ok = false; }); cv.addEventListener?.('webglcontextrestored', () => { montar(); vivos.forEach((b) => { b.sujo = true; }); });
  }
  function montar() {
    gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }); if (!gl?.createShader || !gl.createShader(35633)) return;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }; prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return; gl.useProgram(prog);
    vbo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, dados.byteLength, gl.DYNAMIC_DRAW); ['p', 'u', 'k'].forEach((a, i) => { const l = gl.getAttribLocation(prog, a); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, i === 2 ? 3 : 2, gl.FLOAT, false, 28, i * 8); });
    loc = { r: gl.getUniformLocation(prog, 'r'), s: gl.getUniformLocation(prog, 's') }; gl.uniform2f(loc.r, CW, CH); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST);
    for (const f of Object.values(folhas)) f.tex = null; ok = true;
  }
  function textura(f) {
    if (!f.tex) { f.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, f.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f.im); for (const [a, b] of [[10241, 9729], [10240, 9729], [10242, 33071], [10243, 33071]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
    gl.bindTexture(gl.TEXTURE_2D, f.tex);
  }
  async function carregar() { iniciar(); await Promise.all(Object.keys(PECAS).map(async (k) => { folhas[k] = { ...PECAS[k], im: await Comum.imagem(window.pecasLocais?.[k] || 'img/p-' + k + '.webp') }; })); }
  const vert = (x, y, u, v, l, a, al) => { let o = n * 7; dados[o++] = x; dados[o++] = y; dados[o++] = u / 1024; dados[o++] = v / 344; dados[o++] = l; dados[o++] = a; dados[o] = al; n++; };
  function quad(A, B, C2, E, r, l = 1, al = 1, s = 0) { // corners tl tr br bl, r = [x, y, w, h] in the sheet
    const [x, y, w, h] = r, q = [[A, x, y, -s], [B, x + w, y, s], [C2, x + w, y + h, s], [E, x, y + h, -s]]; for (const i of [0, 1, 2, 0, 2, 3]) vert(q[i][0][0], q[i][0][1], q[i][1], q[i][2], l, q[i][3], al);
  }
  const lim = (x, a, b) => Math.max(a, Math.min(b, x)), suave = (x) => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
  const mola = (x = 0) => ({ x, v: 0 }), puxa = (m, alvo, w, z, f = 0) => { m.v += ((alvo - m.x) * w * w - 2 * z * w * m.v + f) * H120; m.x += m.v * H120; };
  // what each mood asks from the body. b neck bend (+ forward), n neck length, e eyes out, l eyelids, i eyelid slant, s length, h height, g stride, p pupil size
  const NORMAL = { b: 0.05, n: 1, e: 0.12, l: 0.1, i: 0, s: 1, h: 1, g: 1, p: 1, r: 0 };
  const HUMOR = {
    sprint: { b: 0.26, n: 1.05, e: 0.1, l: 0.34, i: 0.26, s: 1.09, h: 0.93, g: 1.15 }, dorme: { b: 0.62, n: 0.72, e: 0, l: 1, s: 1.04, h: 0.86 }, sonambulo: { b: 0.12, n: 1.02, e: 0, l: 1, g: 1.2 },
    susto: { b: -0.42, n: 1.12, e: 1, l: -0.1, s: 0.86, h: 1.1, p: 0.6 }, casco: { r: 1, e: 0 }, tonto: { b: 0.1, n: 0.94, e: 0.35, l: 0.22, p: 0.75, s: 0.96 }, escorrega: { b: -0.5, n: 1.05, e: 1, l: 0, p: 0.6 },
    lanche: { b: 1.0, n: 0.95, e: 0.1, l: 0.3, s: 1.02 }, vento: { b: -0.48, n: 1.05, e: 0.5, l: 0.5, s: 0.9, h: 0.95 }, festa: { b: -0.12, n: 1.1, e: 0.75, l: 0, h: 1.06 }, flexao: { b: 0.1, l: 0.3, i: 0.25 }, pose: { b: -0.22, n: 1.1, l: 0.42, h: 1.08, s: 0.94 }, fotos: { b: -0.25, n: 1.1, l: 0.45, h: 1.05 },
    distrai: { b: -0.2, n: 1.08, e: 0.6 }, historia: { b: 0.05, n: 1, l: 0.35 }, ouve: { b: -0.05, l: 0.5 }, foguete: { b: -0.4, n: 1, e: 0.9, l: -0.1, s: 1.12, h: 0.9, p: 0.7, g: 0 }, panico: { b: 0.2, n: 1.12, e: 1, l: -0.1, p: 0.55, g: 1.3 }, lumbago: { b: 0.5, n: 0.9, l: 0.8 }, onda: { b: -0.15, n: 1.08, e: 0.8, l: 0, g: 0 }, triste: { b: 0.5, n: 0.86, e: 0, l: 0.45, i: -0.3, h: 0.95 }, escuro: { e: 0.9, l: -0.1, p: 1.3 }, ofendida: { b: -0.16, n: 1.08, l: 0.4, i: 0.35, g: 1.2 },
  };
  Object.assign(HUMOR, { voa: { b: -0.55, n: 1.22, e: 1.2, l: -0.1, s: 0.86, h: 1.06, p: 0.5 }, esmagado: { b: 0.3, n: 0.68, e: 1.1, l: 0, s: 1.34, h: 0.42, p: 0.55, g: 0 }, empurra: { b: 0.4, n: 1.08, e: 0.7, l: 0, s: 1.2, h: 0.88, p: 0.65 }, cheira: { b: 0.45, n: 1.24, e: 0.45, l: 0.25, s: 1.12 }, pulinho: { b: -0.22, n: 1.1, e: 0.4, s: 0.88, h: 1.16 }, cochila: { b: 0.62, n: 0.74, e: 0, l: 1, s: 1.02, h: 0.88 }, cansado: { b: 0.34, n: 0.86, e: 0, l: 0.62, i: -0.2, h: 0.92 }, arrancada: HUMOR.sprint, juventude: HUMOR.sprint, descansado: HUMOR.sprint, desfile: HUMOR.pose, fogueteRe: HUMOR.foguete, contramao: HUMOR.panico, giro: HUMOR.escorrega });
  class Boneco {
    constructor(id, vaga) { this.id = id; this.vaga = vaga; this.f = folhas[id]; this.fase = Math.random(); this.t = Math.random() * 9; this.acc = 0; this.tic = 0; this.sem = 0; this.m = { ...NORMAL }; this.humor = ''; this.v = 0; this.cabX = this.cabY = null; this.cvx = this.cvy = 0;
      this.pesc = mola(0.05); this.nu = mola(1); this.cas = mola(); this.cdx = mola(); this.alt = mola(1); this.ch = mola(); this.fog = mola(); this.o = this.f.olhos.map(() => ({ x: mola(), y: mola() })); this.pisca = 1; this.proxPisca = 1 + Math.random() * 3; this.olhar = [0.4, 0]; this.alvoOlhar = [0.4, 0]; this.proxOlhar = 1; this.sujo = true; this.tab = new Float32Array(COL + 1); this.comp = new Float32Array(COL + 1); this.f0 = 0; vivos.add(this); this.passo(0.2, 0); }
    /** v = speed in snail lengths per second; humor = mood name; sacode = extra kick */
    passo(dt, v, humor = '') {
      this.humor = humor; const alvo = { ...NORMAL, ...(HUMOR[humor] || {}) }; this.acc += Math.min(dt, 0.1);
      while (this.acc >= H120) {
        this.acc -= H120; const dv = lim((v - this.v) / H120, -14, 14); this.v = v; this.t += H120; const t = this.t, m = this.m; for (const k in alvo) m[k] += (alvo[k] - m[k]) * H120 * (k === 'r' ? 7.5 : k === 'l' ? 16 : 9);
        this.fase += v * m.g * H120 / D; const g = this.passada();
        let b = m.b, h = m.h; if (humor === 'dorme') { h += 0.045 * Math.sin(t * 2.6); b += 0.05 * Math.sin(t * 2.6); } else if (humor === 'lanche') b += 0.13 * Math.sin(t * 17); else if (humor === 'historia') b += 0.12 * Math.sin(t * 7); else if (humor === 'flexao') { const q = Math.abs(Math.sin(t * 5)); h *= 0.74 + 0.36 * q; } else if (humor === 'tonto') b += 0.32 * Math.sin(t * 4.6); else if (humor === 'festa') b += 0.22 * Math.sin(t * 13); else if (humor === 'sonambulo') b += 0.16 * Math.sin(t * 3.4); else if (humor === 'vento') b += 0.07 * Math.sin(t * 23); else b += 0.035 * Math.sin(t * 1.9);
        const puxao = g.v * 2.6 + dv * 0.5; puxa(this.pesc, b - lim(g.v, -2, 2) * 0.05, 10, 0.38, -dv * 1.5); puxa(this.nu, m.n * (1 - m.r * 0.75), 11, 0.42); puxa(this.alt, h, 13, 0.36);
        puxa(this.cas, g.s * -0.035, 11.5, 0.17, -puxao * 1.15); puxa(this.cdx, 0, 14, 0.24, -puxao * 26); puxa(this.fog, this.cas.x * 0.6, 15, 0.12, -puxao * 1.5); if (Math.abs(this.fog.x) > 0.42) { this.fog.x = 0.42 * Math.sign(this.fog.x); this.fog.v *= -0.3; }
        // eyes and hat feel how the head really moved
        const [x, y] = this.ponto(this.f.testa0[0], this.f.testa0[1]), vx = this.cabX == null ? 0 : (x - this.cabX) / H120, vy = this.cabX == null ? 0 : (y - this.cabY) / H120, ax = lim((vx - this.cvx) / H120, -9000, 9000), ay = lim((vy - this.cvy) / H120, -9000, 9000); this.cabX = x; this.cabY = y; this.cvx = vx; this.cvy = vy;
        this.o.forEach((o, i) => { const w = 13.5 - i * 2.5; puxa(o.x, 0, w, 0.15, -ax * 0.8 - dv * 55); puxa(o.y, 0, w + 2, 0.15, -ay * 0.9); o.x.x = lim(o.x.x, -27, 30); o.y.x = lim(o.y.x, -22, 14); });
        const teto = this.id === 'madame' ? -10 * lim(m.e, 0, 1) : 0; this.ch.v += (1500 + ay * 0.6) * H120; this.ch.x += this.ch.v * H120; if (this.ch.x > teto) { this.ch.x = teto; this.ch.v = this.ch.v > 60 ? -this.ch.v * 0.35 : 0; } if (this.ch.x < -20) { this.ch.x = -20; this.ch.v = 0; }
        this.proxPisca -= H120; if (this.proxPisca < 0) { this.pisca = 0; this.proxPisca = 1.5 + Math.random() * 3.5; } this.pisca = Math.min(1, this.pisca + H120 * 4.2);
        this.proxOlhar -= H120; if (this.proxOlhar < 0) { const q = Math.random(); this.alvoOlhar = q < 0.55 ? [0.45, 0.05] : q < 0.75 ? [-0.35, 0] : q < 0.88 ? [0.2, -0.4] : [0.2, 0.42]; this.proxOlhar = 0.7 + Math.random() * 1.8; } if (humor === 'tonto') this.alvoOlhar = [0.45 * Math.cos(t * 9), 0.45 * Math.sin(t * 9)]; if (humor === 'lanche') this.alvoOlhar = [0.2, 0.45]; if (this.foco) this.alvoOlhar = this.foco; for (const i of [0, 1]) this.olhar[i] += (this.alvoOlhar[i] - this.olhar[i]) * H120 * 26;
        this.tic += H120; if (this.tic >= TIC) { this.tic -= TIC; this.sem = (this.sem + 1) % 97; this.sujo = true; }
      }
    }
    chute(f = 1) { this.cas.v -= 3.4 * f; this.ch.v -= 330 * f; this.o.forEach((o, i) => { o.y.v -= (190 + i * 60) * f; }); this.alt.v += 2.6 * f; }
    /** s = stretch of the whole body (-1..1), v = its speed, x = how far the nose runs ahead of the race position (in lengths) */
    passada() { const a = this.fase * 6.2832, s = Math.sin(a), k = lim(Math.abs(this.v) * 2.2, 0, 1) * this.m.g; return { s: s * k, v: Math.cos(a) * k * this.v / D * 1.2, x: s * k * 0.075, k }; }
    tabela() {
      const g = this.passada(), S = this.m.s * (1 + 0.17 * g.s), A = 0.29 * g.k; let x = 0; this.S = S; this.A = A;
      for (let i = 0; i <= COL; i++) { const c = Math.cos(6.2832 * (i / COL * 1.55 - this.fase * 1.0)); this.comp[i] = c * A; if (i) x += (1 + (this.comp[i] + this.comp[i - 1]) / 2) * S / COL; this.tab[i] = x; }
    }
    pe(x, y) { // foot: x follows the ripple, height keeps the volume
      const f = this.f, q = lim(x / 420, 0, 1) * COL, i = Math.min(COL - 1, Math.floor(q)), k = q - i, X = this.tab[i] + (this.tab[i + 1] - this.tab[i]) * k, c = this.comp[i] + (this.comp[i + 1] - this.comp[i]) * k, h = this.alt.x * (1 - c * 0.85) / Math.sqrt(this.S), d = f.sola - y, solta = Math.max(0, -c) * 34 * lim(1 - d / 160, 0, 1);
      return [(X - this.tab[COL]) * 420 + 420 + (x > 420 ? x - 420 : 0), f.sola - d * h - solta, c];
    }
    ponto(x, y) { // any point of the body, in picture pixels (y down, ground = f.sola)
      if (!this.pronta) this.tabela(); const f = this.f, [gx, gy] = f.gola, p = this.pe(x, y), w = suave((gy + 30 - y) / 60) * suave((x - gx + 34) / 40);
      if (w > 0) { const b = this.pe(gx, gy), t = suave((gy - y) / (gy * 0.85)), a = this.pesc.x * (0.25 + 0.75 * t), dy = (y - gy) * this.nu.x, larg = 1 + (1 - this.nu.x) * 0.35, dx = (x - gx) * larg, c = Math.cos(a), s = Math.sin(a); p[0] += (b[0] + dx * c - dy * s - p[0]) * w; p[1] += (b[1] + dx * s + dy * c - p[1]) * w; }
      if (this.m.r > 0.01) { const r = suave(this.m.r * 1.08), cx = 170, cy = f.sola - 55; p[0] += (cx + (p[0] - cx) * 0.25 - p[0]) * r; p[1] += (cy + (p[1] - cy) * 0.2 - p[1]) * r; } return p;
    }
    peca(r, X, Y, ang, sx = 1, sy = 1, ax, ay, l = 1) { const c = Math.cos(ang), s = Math.sin(ang), T = (x, y) => { const dx = (x - ax) * sx, dy = (y - ay) * sy; return [X + dx * c - dy * s, Y + dx * s + dy * c]; }, [, , w, h, px, py] = r; quad(T(px, py), T(px + w, py), T(px + w, py + h), T(px, py + h), r, l); }
    bola(r, x, y, rx, ry, l = 1, al = 1, v0 = 0, v1 = 1, ang = 0) { const c = Math.cos(ang), s = Math.sin(ang), T = (a, b) => [x + a * c - b * s, y + a * s + b * c], a = -ry + 2 * ry * v0, b = -ry + 2 * ry * v1; quad(T(-rx, a), T(rx, a), T(rx, b), T(-rx, b), [r[0], r[1] + r[3] * v0, r[2], r[3] * (v1 - v0)], l, al); }
    pintar() {
      this.sujo = false; this.pose = { x: this.passada().x, S: this.S, r: this.m.r }; if (!ok) return; this.tabela(); this.pronta = true; n = 0; const f = this.f, m = this.m, dx0 = OX, dy0 = CHAO - f.sola, c = f.corpo, mv = (p) => [p[0] + dx0, p[1] + dy0];
      const corpo = m.r < 0.93; this.vistas = []; let P = [];
      if (corpo) { for (let j = 0; j <= LIN; j++) for (let i = 0; i <= COL; i++) { const x = c[4] + c[2] * i / COL, y = c[5] + c[3] * j / LIN, p = this.ponto(x, y); P.push([p[0] + dx0, p[1] + dy0, c[0] + c[2] * i / COL, c[1] + c[3] * j / LIN, 1 - lim(this.pe(x, y)[2], -0.2, 0.2) * 0.75 * lim((y - f.gola[1] + 40) / 60, 0, 1)]); } for (let j = 0; j < LIN; j++) for (let i = 0; i < COL; i++) { const a = j * (COL + 1) + i; for (const k of [a, a + 1, a + COL + 2, a, a + COL + 2, a + COL + 1]) { const q = P[k]; vert(q[0], q[1], q[2], q[3], q[4], 0, 1); } } }
      // shell: rigid, rides on the middle of the foot
      const by = f.gola[1] + 12, q0 = this.pe(150, by), q1 = this.pe(75, by + 6), q2 = this.pe(225, by - 6), rr = suave(m.r), cai = rr * (f.sola - (f.casco[5] + f.casco[3]) - 2), ang = Math.atan2(q2[1] - q1[1] + 12, q2[0] - q1[0]) * 0.55 * (1 - rr) + this.cas.x + rr * 0.05 * Math.sin(this.t * 41), sq = 1 + (this.alt.x - 1) * 0.35, X = q0[0] * (1 - rr) + 165 * rr + this.cdx.x + dx0, Y = q0[1] * (1 - rr) + by * rr + cai + dy0 + 2;
      this.peca(f.casco, X, Y, ang, 1 / Math.sqrt(sq), sq, 150, by); const foguete = this.id === 'foguete'; if (foguete) { const c1 = Math.cos(ang), s1 = Math.sin(ang), vy = 84 - by; this.fogo = [X - vy * s1 - dx0, Y + vy * c1 - dy0]; this.peca(f.extra, X + -vy * s1, Y + vy * c1, ang + this.fog.x * 0.8, 1, 1, 150, 84); }
      if (corpo) {
        const [tx, ty] = f.testa0, cab = this.ponto(tx, ty), cim = this.ponto(tx, ty - 30), a = Math.atan2(cim[0] - cab[0], cab[1] - cim[1]), ca = Math.cos(a), sa = Math.sin(a), k = 1 - rr * 0.7, vovo = this.id === 'vovo', base = this.id.startsWith('base') || foguete, lid = [886, 276, 64, 64], pup = [816, 276, 64, 64];
        if (vovo) { const o = this.o[0]; this.peca(f.extra, ...mv([cab[0] + o.x.x * 0.35, cab[1] + o.y.x * 0.35]), a, k, k, tx, ty); }
        const olhos = f.olhos.map((e, i) => { const o = this.o[vovo ? 0 : i], ex = vovo ? 0 : lim(m.e, 0, 1.2) * (base ? 46 : this.id === 'madame' ? 12 : 32), fx = e[0] - tx + ex * (base ? 0.1 : 0.45) * (i || f.olhos.length < 2 ? 0.7 : 1.3), fy = e[1] - ty - ex * (base ? 1 : 0.62) * (i ? 1.12 : 0.9), q = vovo ? 0.35 : 1, px = cab[0] + (fx * ca - fy * sa) * k + o.x.x * q, py = cab[1] + (fx * sa + fy * ca) * k + o.y.x * q, bx = e[0] - tx - (base ? (i ? 2 : 14) : 10), byy = e[1] - ty + (base ? e[3] * 0.8 + 9 : 8); return { e, p: [px + dx0, py + dy0], r: [cab[0] + bx * ca - byy * sa + dx0, cab[1] + bx * sa + byy * ca + dy0], ex }; });
        for (const { p, r, ex, e } of olhos) if (!vovo && (ex > 6 || Math.hypot(p[0] - r[0], p[1] - r[1]) > e[3] * 0.9)) { // stalk: a tapered strip of the same neck clay
          const gx = f.gola[0] + 26 - f.corpo[4] + f.corpo[0], gy = f.gola[1] - 44 - f.corpo[5] + f.corpo[1], dx = p[0] - r[0], dy = p[1] - r[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = (p[0] + r[0]) / 2 - this.o[0].x.x * 0.4, my = (p[1] + r[1]) / 2; let ant = null; for (let i = 0; i <= 6; i++) { const t = i / 6, x = r[0] * (1 - t) ** 2 + 2 * mx * t * (1 - t) + p[0] * t * t, y = r[1] * (1 - t) ** 2 + 2 * my * t * (1 - t) + p[1] * t * t, w = 10.5 - 3 * t, at = [[x + nx * w, y + ny * w], [x - nx * w, y - ny * w]]; if (ant) quad(ant[0], ant[1], at[1], at[0], [gx, gy + 4 * i, 18, 4], 1.02, 1, 1); ant = at; } }
        this.vistas = olhos.map(({ e, p }) => [p[0] - dx0, p[1] - dy0, e[2] * k, e[3] * k]);
        const pisca = this.pisca < 1 ? Math.sin(this.pisca * Math.PI) : 0, fecha = lim(Math.max(m.l, pisca * 1.05), 0, 1);
        for (const { e, p } of olhos) { const rx = e[2] * k, ry = e[3] * k, d = e[4] * k * m.p, ox = this.olhar[0], oy = this.olhar[1]; this.bola(f.olho, p[0], p[1], rx + 1, ry + 1); this.bola(pup, p[0] + ox * rx * 0.95, p[1] + oy * ry * 0.9, d * (1 - Math.abs(ox) * 0.25), d * 1.18); if (fecha > 0.04) this.bola(lid, p[0], p[1], rx + 2.5, ry + 2.5, 0.96, 1, 0, 0.06 + 0.94 * fecha, fecha > 0.9 ? 0 : m.i); }
        if (f.extra && !vovo && !foguete) this.peca(f.extra, ...mv([cab[0] + this.ch.x * -sa * -1, cab[1] + this.ch.x * ca]), a + this.ch.x * 0.006, k, k, tx, ty);
      }
      this.pronta = false; const vx = (this.vaga % 3) * CW, vy = cv.height - CH * (1 + Math.floor(this.vaga / 3)); gl.viewport(vx, vy, CW, CH); gl.scissor(vx, vy, CW, CH); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); textura(f); gl.uniform1f(loc.s, this.sem); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dados.subarray(0, n * 7)); gl.drawArrays(gl.TRIANGLES, 0, n);
    }
    /** nose at x, ground at y, U = body length in pixels; op: rot, up, vira (-1 mirrors), sx, sy */
    desenhar(g, x, y, U, { rot = 0, up = 0, sx = 1, sy = 1, meio = false } = {}) {
      if (this.sujo) this.pintar(); const k = U / 420, h = this.f.alto * k; g.save(); g.translate(x - U * 0.5 + this.pose.x * U, y - up); if (meio) { g.translate(0, -h * 0.45); g.rotate(rot); g.translate(0, h * 0.45); } else g.rotate(rot); g.scale(sx, sy);
      if (ok) g.drawImage(cv, (this.vaga % 3) * CW, Math.floor(this.vaga / 3) * CH, CW, CH, -U / 2 - OX * k, -CHAO * k, CW * k, CH * k); else { const b = this.f.corpo, c = this.f.casco; for (const q of [b, c, this.f.extra]) if (q) g.drawImage(this.f.im, q[0], q[1], q[2], q[3], -U / 2 + q[4] * k, (q[5] - this.f.sola) * k, q[2] * k, q[3] * k); }
      g.restore();
    }
    fim() { vivos.delete(this); }
  }
  for (const k in PECAS) { const p = PECAS[k]; p.alto = k.startsWith('base') ? 236 : p.H; const e = p.olhos[p.olhos.length - 1]; p.testa0 = [e[0] - 8, e[1] + (k.startsWith('base') || k === 'foguete' ? 40 : 12)]; }
  const criar = (id, vaga) => { vivos.forEach((b) => { if (b.vaga === vaga) b.fim(); }); return new Boneco(id, vaga); };
  return { carregar, criar, HUMOR, get gl() { return ok; }, get folha() { return cv; } };
})();
