// Sky Cutter: the shape and paper of each kite. Only points and colours; desenho.js bends them with the wind.
// Box: x -30..30, y -31 (nose) to 28 (tail knot). q.pol(colour, points), q.bola(colour, x, y, r), q.risco(colour, width, points).
(function () {
  'use strict';
  const espelho = (m) => [...m, ...m.filter((p) => Math.abs(p[0]) > 0.01).reverse().map(([x, y]) => [-x, y])];
  function suave(p, n = 5) { // closed curve through the points
    const v = [], N = p.length; for (let i = 0; i < N; i++) { const a = p[(i + N - 1) % N], b = p[i], c = p[(i + 1) % N], d = p[(i + 2) % N]; for (let k = 0; k < n; k++) { const t = k / n, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); v.push([f(0), f(1)]); } } return v;
  }
  function reto(p, cur = -0.05, n = 5) { // straight paper edges, pulled in a little by the string round the border
    const v = [], N = p.length; for (let i = 0; i < N; i++) { const a = p[i], b = p[(i + 1) % N]; for (let k = 0; k < n; k++) { const t = k / n, s = 1 + Math.sin(t * Math.PI) * cur; v.push([(a[0] + (b[0] - a[0]) * t) * s, (a[1] + (b[1] - a[1]) * t) * s]); } } return v;
  }
  const roda = (n, r, giro = 0, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => { const a = giro + (i / n) * Math.PI * 2, d = typeof r === 'function' ? r(i, a) : r; return [cx + Math.sin(a) * d, cy - Math.cos(a) * d]; });
  const caixote = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const F = {
    // newspaper sheet with two folded flaps: the first kite of every kid
    turma: { cor: '#3f9a94', cor2: '#f3ead2', partes: [{ v: reto([[-12, -25], [12, -25], [21, -13], [16, 21], [0, 26], [-16, 21], [-21, -13]], -0.02) }], hastes: [],
      pinta(q) { q.pol('#f3ead2', [[-10, -27], [10, -27], [10, 28], [-10, 28]]); for (let i = 0; i < 9; i++) { const y = -19 + i * 5; if (i === 3) { q.pol('#8f8672', caixote(-7, y - 1, 6, 9)); q.risco('#8f8672', 1.1, [[1.5, y], [7, y]]); } else if (i === 4) q.risco('#8f8672', 1.1, [[1.5, y], [7, y]]); else q.risco(i ? '#a79d86' : '#4a4036', i ? 1 : 3, [[-7, y], [7 - (i % 3), y]]); } q.risco('rgba(20,50,50,.45)', 1.1, [[-10, -26], [-10, 26]]); q.risco('rgba(20,50,50,.45)', 1.1, [[10, -26], [10, 26]]); } },
    ouro: { cor: '#f7b81f', cor2: '#ffe48a', partes: [{ v: reto(roda(10, (i) => (i % 2 ? 13 : 28)), 0) }], hastes: [[[0, 12], [0, 28]]],
      pinta(q) { const p = roda(10, (i) => (i % 2 ? 13 : 30)); for (let i = 0; i < 10; i += 2) q.pol('#ffe48a', [[0, 0], p[i], p[i + 1]]); q.bola('#e2791f', 0, 0, 5); q.bola('#fff3c4', 0, 0, 2.6); } },
    // spinning top
    bento: { cor: '#3f7d4a', cor2: '#f3e3b0', partes: [{ v: suave(espelho([[0, -30], [4, -29], [4.5, -22], [17, -17], [23, -7], [17, 6], [6, 19], [0, 28]]), 5) }], hastes: [[[0, -29], [0, 28]], [[-22, -8], [22, -8]]],
      pinta(q) { q.pol('#f3e3b0', [[-26, -13], [26, -13], [26, -6], [-26, -6]]); q.pol('#c8432b', [[-26, -3], [26, -3], [26, 1], [-26, 1]]); q.pol('#f3e3b0', [[-20, 10], [20, 10], [20, 14], [-20, 14]]); q.pol('#c8432b', caixote(-6, -32, 12, 9.5)); } },
    // wide and flat, no patience for wind
    nina: { cor: '#e8a300', cor2: '#c2352b', partes: [{ v: reto([[0, -21], [30, 0], [0, 24], [-30, 0]], -0.06, 7) }], hastes: [[[0, -21], [0, 28]], [[-30, 0], [30, 0]]], borlas: [[30, 0], [-30, 0]],
      pinta(q) { q.pol('#f6cf4e', [[0, -24], [32, 0], [0, 0]]); q.pol('#f6cf4e', [[0, 26], [-32, 0], [0, 0]]); q.bola('#c2352b', 0, 0, 10); q.bola('#fbe7b5', 0, 0, 5.5); for (const s of [-1, 1]) q.pol('#c2352b', [[s * 21, -9], [s * 33, 0], [s * 21, 9]]); } },
    // stingray
    tadeu: { cor: '#7a3fa0', cor2: '#f4f0e6', partes: [{ v: suave(espelho([[0, -22], [5, -25], [9, -20], [20, -12], [30, 3], [18, 5], [8, 14], [3, 24], [0, 28]]), 5) }], hastes: [[[0, -20], [0, 28]]],
      pinta(q) { q.pol('#a56bc8', suave(espelho([[0, -18], [12, -9], [22, 1], [10, 5], [0, 14]]))); for (const s of [-1, 1]) { q.bola('#f4f0e6', s * 6, -13, 3.4); q.bola('#2a1636', s * 6, -13.6, 1.7); for (const [x, y, r] of [[13, -5, 2], [18, 0, 1.6], [9, 3, 1.5]]) q.bola('#f4f0e6', s * x, y, r); } q.risco('#f4f0e6', 1.6, [[-3, -7], [0, -5.5], [3, -7]]); } },
    // crochet flower
    olga: { cor: '#2f6fb3', cor2: '#f2b8c6', partes: [{ v: roda(64, (i, a) => 20.5 + 4.6 * Math.abs(Math.cos(a * 4)), 0, 0, -3) }], hastes: [[[0, 20], [0, 28]]],
      pinta(q) { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; q.bola(i % 2 ? '#f2b8c6' : '#f7ead8', Math.sin(a) * 16.5, -3 - Math.cos(a) * 16.5, 5.2); q.bola('#2f6fb3', Math.sin(a) * 16.5, -3 - Math.cos(a) * 16.5, 2); } q.bola('#f7ead8', 0, -3, 9); q.bola('#f2b8c6', 0, -3, 6.6); q.bola('#e8b33a', 0, -3, 3.4); } },
    // swallow
    duda: { cor: '#e2601c', cor2: '#1d4f57', partes: [{ v: suave(espelho([[0, -28], [5, -22], [8, -14], [20, -17], [31, -4], [18, -4], [8, 4], [7, 13], [13, 28], [3, 18], [0, 17]]), 5) }], hastes: [[[0, 16], [0, 28]]],
      pinta(q) { for (const s of [-1, 1]) { q.pol('#1d4f57', suave([[s * 9, -15], [s * 21, -18], [s * 33, -3], [s * 19, -8]])); q.pol('#1d4f57', [[s * 4, 15], [s * 15, 30], [s * 9, 13]]); q.bola('#fff6e3', s * 2.9, -20, 1.6); } q.pol('#fbe3b8', suave(espelho([[0, -14], [5, -6], [3, 9], [0, 13]]))); q.pol('#f7b81f', [[-2.4, -25], [2.4, -25], [0, -30]]); } },
    // shield with a crown
    rei: { cor: '#b3202a', cor2: '#232020', partes: [{ v: reto([[0, -31], [8, -17], [22, -27], [25, 0], [13, 16], [0, 28], [-13, 16], [-25, 0], [-22, -27], [-8, -17]], -0.02) }], hastes: [[[0, -30], [0, 28]]],
      pinta(q) { q.pol('#232020', [[-28, 0], [0, 9], [28, 0], [28, 32], [-28, 32]]); q.pol('#e8b33a', [[-27, -10], [27, -10], [27, -5], [-27, -5]]); q.pol('#e8b33a', reto([[0, 9], [6, 15], [0, 22], [-6, 15]], 0)); for (const x of [-17, 0, 17]) { q.bola('#e8b33a', x, x ? -19 : -22, 3); } for (const x of [-12, 0, 12]) q.bola('#fff6e3', x, -7.5, 1.6); } },
    borboleta: { cor: '#e0587c', cor2: '#3b2a5a', partes: [{ v: suave(espelho([[0, -17], [4, -20], [14, -29], [28, -26], [29, -12], [17, -1], [22, 8], [19, 21], [9, 20], [2, 9], [0, 14]]), 5) }], hastes: [[[0, 10], [0, 28]]], antenas: 1,
      pinta(q) { for (const s of [-1, 1]) { q.pol('#f7b81f', suave([[s * 6, -14], [s * 15, -24], [s * 24, -22], [s * 23, -13], [s * 12, -6]])); q.pol('#7ec8c0', suave([[s * 5, 4], [s * 14, 6], [s * 17, 15], [s * 11, 16]])); q.bola('#3b2a5a', s * 18, -18, 3.4); q.bola('#fff6e3', s * 18, -18, 1.5); } q.pol('#3b2a5a', suave(espelho([[0, -20], [2.6, -14], [2.2, 6], [0, 16]]))); } },
    peixe: { cor: '#f2efe4', cor2: '#e2551f', partes: [{ v: suave([[0, -30], [8, -25], [11, -14], [21, -8], [19, 1], [10, 2], [6, 12], [15, 26], [4, 22], [0, 24], [-4, 22], [-15, 26], [-6, 12], [-10, 2], [-19, 1], [-21, -8], [-11, -14], [-8, -25]], 5) }], hastes: [[[0, 23], [0, 28]]],
      pinta(q) { q.pol('#e2551f', suave([[-10, -24], [2, -28], [7, -16], [-3, -10], [-12, -14]])); q.pol('#e2551f', suave([[1, -3], [12, -4], [7, 10], [-2, 8]])); for (const s of [-1, 1]) { q.pol('#f0854a', suave([[s * 10, -13], [s * 24, -9], [s * 20, 3], [s * 10, 0]])); q.risco('rgba(120,40,20,.5)', 1, [[s * 11, -8], [s * 19, -5]]); q.bola('#2a1712', s * 5, -21, 2); q.pol('#e2551f', [[s * 3, 16], [s * 17, 28], [s * 5, 23]]); } for (let y = -8; y < 12; y += 5) for (let x = -6 + ((y + 8) % 2) * 2; x <= 7; x += 5) q.risco('rgba(120,60,40,.4)', 0.9, [[x - 2, y], [x, y + 2.4], [x + 2, y]]); } },
    // little pinwheel: four blades, all leaning the same way
    carrapeta: { cor: '#d8327a', cor2: '#f7b81f', partes: [0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a); return { cor: i % 2 ? '#f7b81f' : '#d8327a', v: suave([[0, 0], [-3, -12], [2, -25], [15, -23], [11, -9]], 5).map(([x, y]) => [x * c - y * s, x * s + y * c]) }; }), hastes: [[[0, 20], [0, 28]]],
      pinta(q) { for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a); q.pol(i % 2 ? '#fbe08a' : '#f08cb4', suave([[3, -10], [4, -21], [12, -20], [9, -10]]).map(([x, y]) => [x * c - y * s, x * s + y * c])); } q.bola('#2f6f77', 0, 0, 5); q.bola('#fff6e3', 0, 0, 2.3); } },
    // box kite, two cells on four sticks
    caixa: { cor: '#2f6f77', cor2: '#f0b040', atras: [[[-18, -24], [-18, 22]], [[12, -24], [12, 24]], [[21, -29], [21, 18]], [[-9, -29], [-9, 18]]], partes: [-25, 6].flatMap((y) => [{ cor: '#173f47', v: reto([[-18, y], [-9, y - 5], [21, y - 5], [12, y]], 0, 2) }, { cor: '#2f6f77', v: reto(caixote(-18, y, 30, 17), 0, 4) }, { cor: '#1f525a', v: reto([[12, y], [21, y - 5], [21, y + 12], [12, y + 17]], 0, 3) }]), hastes: [[[0, 23], [0, 28]]],
      pinta(q) { for (const y of [-25, 6]) { q.pol('#f0b040', caixote(-18, y + 5.5, 30, 6)); q.pol('#c98a2e', [[12, y + 5.5], [21, y + 0.5], [21, y + 6.5], [12, y + 11.5]]); q.bola('#c8432b', -3, y + 8.5, 5); } } },
    // round head and a body of paper plates
    dragao: { cor: '#c8332b', cor2: '#3f9a58', partes: [{ cor: '#e8b33a', v: suave([[7, -17], [10, -29], [18, -31], [16, -14]], 4) }, { cor: '#e8b33a', v: suave([[-7, -17], [-10, -29], [-18, -31], [-16, -14]], 4) }, { v: roda(56, (i, a) => 20 + 2.2 * Math.abs(Math.sin(a * 7)), 0, 0, 2) }], hastes: [[[0, 22], [0, 28]]],
      pinta(q) { q.pol('#3f9a58', suave(espelho([[0, -14], [11, -16], [17, -8], [6, -5], [0, -8]]))); for (const s of [-1, 1]) { q.bola('#fff6e3', s * 7.5, -1.5, 5.4); q.bola('#2a1712', s * 6.6, -0.8, 2.6); q.bola('#e8b33a', s * 4, 7.4, 2.2); q.risco('#e8b33a', 1.6, [[s * 7, 9], [s * 14, 7], [s * 19, 11]]); } q.pol('#3b1414', suave([[-10, 11], [0, 13], [10, 11], [6, 19], [-6, 19]])); for (const x of [-6, -2, 2, 6]) q.pol('#fff6e3', [[x - 1.9, 12], [x + 1.9, 12], [x, 15.6]]); } },
    caravela: { cor: '#f3e3b0', cor2: '#c8432b', atras: [[[0, -31], [0, 12]], [[-14, -20], [-14, 12]], [[15, -18], [15, 12]]], partes: [{ cor: '#8a5530', v: suave([[-28, 8], [-20, 12], [0, 14], [20, 12], [29, 6], [24, 20], [12, 26], [-12, 26], [-23, 20]], 4) }, { v: suave([[-22, -18], [-8, -20], [-6, -6], [-9, 6], [-24, 6], [-21, -6]], 4) }, { v: suave([[8, -17], [21, -16], [23, -5], [26, 4], [9, 6], [11, -6]], 4) }, { cor: '#fbf1da', v: suave([[-9, -29], [10, -29], [13, -12], [11, 8], [-10, 8], [-7, -11]], 4) }], hastes: [[[0, 25], [0, 28]]],
      pinta(q) { q.pol('#c8432b', caixote(-1.8, -22, 5.5, 26)); q.pol('#c8432b', caixote(-8, -13, 19, 5.5)); for (const [a, b] of [[-24, -7], [8, 27]]) for (const y of [-13, -2]) q.pol('#2f6f77', caixote(a, y, b - a, 4.5)); q.pol('#5f3820', [[-26, 15], [27, 14], [24, 17.5], [-24, 18.5]]); for (const x of [-15, -5, 5, 15]) q.bola('#f0b040', x, 21, 1.8); } },
  };
  const RAB = { olga: 'petala', dragao: 'disco' };
  window.Formas = { F, RAB, suave, reto, roda };
})();
