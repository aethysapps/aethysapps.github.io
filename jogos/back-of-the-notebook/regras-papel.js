// Os passatempos de uma pessoa só, sem DOM. Tudo aqui é provado por testes/papel.test.mjs.
(function (raiz) {
  'use strict';
  const VIZ = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const baralho = (v, r) => { const a = [...v]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sorte = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const lados = (w, h, i) => VIZ.map(([a, b]) => { const x = i % w + a, y = ((i / w) | 0) + b; return x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x; });
  const roda8 = (w, h, i) => { const x = i % w, y = (i / w) | 0, s = []; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && x + a >= 0 && y + b >= 0 && x + a < w && y + b < h) s.push((y + b) * w + x + a); return s; };

  // ---------------------------------------------------------------- LABIRINTO
  // abre[i] = bits das paredes abertas (cima 1, direita 2, baixo 4, esquerda 8). O risco não passa duas vezes no mesmo lugar.
  const Labirinto = (() => {
    const FASES = [{ w: 7, h: 8, s: 3 }, { w: 7, h: 8, s: 5, voltas: 7, estrelas: 2 }, { w: 10, h: 12, s: 8 }, { w: 9, h: 11, s: 2, voltas: 12, estrelas: 3 }, { w: 13, h: 16, s: 4 }, { w: 11, h: 14, s: 6, voltas: 20, estrelas: 4 }, { w: 16, h: 20, s: 9 }, { w: 14, h: 17, s: 7, voltas: 32, estrelas: 5 }, { w: 16, h: 19, s: 13, voltas: 42, estrelas: 6 }];
    const curto = (m, de, ate) => { const p = new Map([[de, -1]]), f = [de]; for (const i of f) { if (i === ate) break; m.viz(i).forEach((j) => { if (!p.has(j)) { p.set(j, i); f.push(j); } }); } if (!p.has(ate)) return null; const c = []; for (let i = ate; i >= 0; i = p.get(i)) c.unshift(i); return c; };
    function gerar({ w, h, s, voltas = 0, estrelas = 0 }) {
      const r = sorte(s * 7919 + w), abre = new Array(w * h).fill(0), fim = w * h - 1, visto = new Set([0]), pilha = [0];
      const m = { w, h, abre, ini: 0, fim, estrelas: [], viz: (i) => lados(w, h, i).filter((j, d) => j >= 0 && abre[i] & (1 << d)) }, abrir = (i, d) => { const j = lados(w, h, i)[d]; abre[i] |= 1 << d; abre[j] |= 1 << ((d + 2) % 4); };
      while (pilha.length) { const i = pilha[pilha.length - 1], l = lados(w, h, i), op = [0, 1, 2, 3].filter((d) => l[d] >= 0 && !visto.has(l[d])); if (!op.length) { pilha.pop(); continue; } const d = op[Math.floor(r() * op.length)]; abrir(i, d); visto.add(l[d]); pilha.push(l[d]); }
      for (let n = 0, g = 0; n < voltas && g < 5000; g++) { const i = Math.floor(r() * w * h), d = 1 + Math.floor(r() * 2), j = lados(w, h, i)[d]; if (j < 0 || abre[i] & (1 << d)) continue; abrir(i, d); n++; }
      m.solucao = curto(m, 0, fim);
      if (estrelas) { // um caminho comprido qualquer dá o lugar das estrelas, longe do caminho curto
        const reto = new Set(m.solucao); let melhor = null, nota = -1;
        for (let t = 0; t < 900; t++) {
          const c = [0], u = new Set(c); let i = 0; while (i !== fim) { const op = m.viz(i).filter((j) => !u.has(j)); if (!op.length) break; i = op[Math.floor(r() * op.length)]; c.push(i); u.add(i); } if (i !== fim) continue;
          const fora = c.filter((j) => !reto.has(j)); if (fora.length > nota && fora.length >= estrelas * 2) { nota = fora.length; melhor = { c, fora }; }
        }
        if (!melhor) return null; const p = melhor.fora.length / estrelas; for (let k = 0; k < estrelas; k++) m.estrelas.push(melhor.fora[Math.floor(k * p + p / 2)]); m.solucao = melhor.c;
      }
      return m;
    }
    const novo = (f) => { const m = gerar(f); return { m, c: [m.ini], fim: false }; };
    const faltam = (e) => e.m.estrelas.filter((s) => !e.c.includes(s)).length;
    /** leva a ponta até a casa j, só por corredor aberto e reto o bastante para o dedo. Devolve quantas casas mudou */
    function ir(e, j) {
      if (e.fim || j < 0) return 0; const { w } = e.m; let k = e.c.indexOf(j), n = 0; if (k >= 0) { n = e.c.length - 1 - k; e.c.length = k + 1; return -n; }
      const d = (a) => Math.abs(a % w - j % w) + Math.abs(((a / w) | 0) - ((j / w) | 0));
      for (;;) { const p = e.c[e.c.length - 1]; if (p === j || p === e.m.fim) break; const q = e.m.viz(p).filter((x) => !e.c.includes(x) && d(x) < d(p)).sort((a, b) => d(a) - d(b))[0]; if (q == null) break; e.c.push(q); n++; if (q === e.m.fim && !faltam(e)) { e.fim = true; break; } }
      return n;
    }
    return { FASES, gerar, novo, ir, faltam, curto };
  })();

  // ---------------------------------------------------------------- SUDOKU
  const Sudoku = (() => {
    const caixa = { 4: [2, 2], 6: [3, 2], 9: [3, 3] };
    const grupos = (n) => { const [a, b] = caixa[n], g = []; for (let i = 0; i < n; i++) { g.push(Array.from({ length: n }, (_, j) => i * n + j), Array.from({ length: n }, (_, j) => j * n + i)); const X = (i % (n / a)) * a, Y = ((i / (n / a)) | 0) * b; g.push(Array.from({ length: n }, (_, j) => (Y + ((j / a) | 0)) * n + X + j % a)); } return g; };
    const pares = {}; const vizinhos = (n) => (pares[n] ||= Array.from({ length: n * n }, (_, i) => [...new Set(grupos(n).filter((g) => g.includes(i)).flat())].filter((j) => j !== i)));
    const cabe = (n, v, i) => { const u = new Set(vizinhos(n)[i].map((j) => v[j])); return Array.from({ length: n }, (_, k) => k + 1).filter((k) => !u.has(k)); };
    function contar(n, v0, lim = 2, r = null) { const v = [...v0]; let achou = 0, sol = null; const vai = () => { let b = -1, o = null; for (let i = 0; i < n * n; i++) if (!v[i]) { const c = cabe(n, v, i); if (!o || c.length < o.length) { b = i; o = c; if (c.length < 2) break; } } if (b < 0) { achou++; sol = [...v]; return achou >= lim; } for (const k of r ? baralho(o, r) : o) { v[b] = k; if (vai()) return true; } v[b] = 0; return false; }; vai(); return { n: achou, sol }; }
    /** resolve só com "só cabe este número" e "só cabe nesta casa". Devolve quantas vezes precisou do segundo, ou -1 */
    function humano(n, v0) { const v = [...v0]; let esc = 0; for (;;) { let fez = false, falta = false; for (let i = 0; i < n * n; i++) if (!v[i]) { falta = true; const c = cabe(n, v, i); if (c.length === 1) { v[i] = c[0]; fez = true; } } if (!falta) return esc; if (fez) continue; for (const g of grupos(n)) for (let k = 1; k <= n; k++) { if (g.some((i) => v[i] === k)) continue; const o = g.filter((i) => !v[i] && cabe(n, v, i).includes(k)); if (o.length === 1) { v[o[0]] = k; fez = true; esc++; } } if (!fez) return -1; } }
    function gerar(n, alvo, r) { const sol = contar(n, new Array(n * n).fill(0), 1, r).sol, v = [...sol]; let c = n * n; for (const i of baralho(v.map((_, j) => j), r)) { if (c <= alvo) break; const x = v[i]; v[i] = 0; if (humano(n, v) < 0) v[i] = x; else c--; } return { n, v, sol, pistas: c, esc: humano(n, v) }; }
    const novo = (f) => { const v = [...f.t].map(Number); return { n: f.n, v, fixo: v.map((x) => !!x), fim: false }; };
    const briga = (e, i) => (e.v[i] ? vizinhos(e.n)[i].filter((j) => e.v[j] === e.v[i]) : []);
    function por(e, i, k) { if (e.fim || e.fixo[i]) return false; e.v[i] = e.v[i] === k ? 0 : k; if (e.v.every((x) => x) && e.v.every((_, j) => !briga(e, j).length)) e.fim = true; return true; }
    return { caixa, grupos, contar, humano, gerar, novo, briga, por, FASES: [] };
  })();

  // ---------------------------------------------------------------- CAÇA-PALAVRAS
  const Caca = (() => {
    const D = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
    /** tema = chave em PALAVRAS; dirs = quantas das 8 direções valem; dica: 'lista' ou 'inicial' */
    const FASES = [{ tema: 'escola', w: 8, h: 8, n: 5, dirs: 2 }, { tema: 'bicho', w: 9, h: 9, n: 6, dirs: 4 }, { tema: 'praia', w: 9, h: 10, n: 7, dirs: 4 }, { tema: 'cozinha', w: 9, h: 10, n: 7, dirs: 6 }, { tema: 'ceu', w: 10, h: 10, n: 7, dirs: 4, dica: 'inicial' }, { tema: 'musica', w: 10, h: 11, n: 8, dirs: 8 }, { tema: 'mato', w: 10, h: 11, n: 8, dirs: 8, dica: 'inicial' }, { tema: 'cozinha', w: 11, h: 12, n: 9, dirs: 8, dica: 'inicial' }, { tema: 'praia', w: 12, h: 12, n: 10, dirs: 8, dica: 'inicial' }];
    const linha = (w, h, i, [a, b], t) => { const x = i % w, y = (i / w) | 0, fx = x + a * (t - 1), fy = y + b * (t - 1); return fx < 0 || fy < 0 || fx >= w || fy >= h ? null : Array.from({ length: t }, (_, k) => i + k * (b * w + a)); };
    function vezes(w, h, L, p) { const u = new Set(); for (let i = 0; i < w * h; i++) if (L[i] === p[0]) for (const d of D) { const c = linha(w, h, i, d, p.length); if (c && c.every((j, k) => L[j] === p[k])) u.add(Math.min(c[0], c[c.length - 1]) + ':' + Math.max(c[0], c[c.length - 1])); } return u.size; }
    function gerar(f, lista, r) {
      const { w, h } = f, bons = lista.filter((p) => p.length <= Math.max(w, h));
      for (let t = 0; t < 400; t++) {
        const pal = []; for (const p of baralho(bons, r)) if (pal.length < f.n && !pal.some((q) => q.includes(p) || p.includes(q))) pal.push(p); const L = new Array(w * h).fill(''), onde = {}; let ok = true;
        pal.sort((a, b) => b.length - a.length);
        for (const [z, p] of pal.entries()) { const op = []; for (let k = 0; k < 90; k++) { const d = D[(z + k) % f.dirs], c = linha(w, h, Math.floor(r() * w * h), d, p.length); if (c && c.every((j, q) => !L[j] || L[j] === p[q])) op.push([c.filter((j) => L[j]).length + r() * 0.8, c]); } if (!op.length) { ok = false; break; } op.sort((a, b) => b[0] - a[0]); const c = op[0][1]; c.forEach((j, q) => (L[j] = p[q])); onde[p] = c; }
        if (!ok) continue; const letras = pal.join(''); for (let i = 0; i < L.length; i++) if (!L[i]) L[i] = letras[Math.floor(r() * letras.length)];
        if (pal.every((p) => vezes(w, h, L, p) === 1)) return { w, h, L, pal: pal.sort(), onde };
      }
      return null;
    }
    /** casas em linha reta de a até b, encaixando na direção mais perto */
    function reta(w, h, a, b) { const dx = b % w - a % w, dy = ((b / w) | 0) - ((a / w) | 0), t = Math.max(Math.abs(dx), Math.abs(dy)); if (!t) return [a]; const o = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, d = [Math.round(Math.cos(o)), Math.round(Math.sin(o))]; for (let n = t + 1; n > 0; n--) { const c = linha(w, h, a, d, n); if (c) return c; } return [a]; }
    const novo = (f, lista, r) => ({ ...gerar(f, lista, r), achou: [], fim: false });
    function marcar(e, c) { const s = c.map((i) => e.L[i]).join(''), v = [...s].reverse().join(''), p = e.pal.find((q) => (q === s || q === v) && !e.achou.includes(q)); if (!p) return null; e.achou.push(p); e.fim = e.achou.length === e.pal.length; return p; }
    return { FASES, D, gerar, novo, reta, marcar, vezes };
  })();

  // ---------------------------------------------------------------- PARES (liga os números iguais e enche a folha)
  const Pares = (() => {
    /** conta soluções que enchem todas as casas, até lim. t = número por casa (0 vazio). Varre casa por casa com o par da ponta (plug DP) */
    function contar(w, h, t, lim = 2) {
      // estado: para cada coluna o rótulo do fio que desce, mais o fio que vai para a direita. rótulos: número > 0 já sabido; negativo = fio ainda sem número
      let est = new Map([[new Array(w + 1).fill(0).join(','), 1]]);
      const norma = (v) => { const m = new Map(); return v.map((x) => { if (x >= 0) return x; if (!m.has(x)) m.set(x, -1 - m.size); return m.get(x); }).join(','); };
      const troca = (v, a, b) => v.map((x) => (x === a ? b : x));
      for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) {
        const nov = new Map(), num = t[y * w + x], põe = (v, q) => { const k = norma(v); nov.set(k, Math.min(lim, (nov.get(k) || 0) + q)); };
        for (const [k, q] of est) {
          const v = k.split(',').map(Number), cima = v[x], esq = v[w], dir = x < w - 1, bai = y < h - 1, V = (c, d, base = v) => { const n = [...base]; n[x] = c; n[w] = d; return n; };
          if (num) { // ponta: um fio só
            if (cima && esq) continue; const f = cima || esq;
            if (f) { if (f > 0) { if (f === num) põe(V(0, 0), q); } else põe(troca(V(0, 0), f, num), q); }
            else { if (bai) põe(V(num, 0), q); if (dir) põe(V(0, num), q); }
          } else if (cima && esq) { if (cima === esq) { if (cima > 0) põe(V(0, 0), q); } else if (cima > 0 && esq > 0) continue; else { const a = cima < 0 ? cima : esq, b = cima < 0 ? esq : cima; põe(troca(V(0, 0), a, b), q); } }
          else if (cima || esq) { const f = cima || esq; if (bai) põe(V(f, 0), q); if (dir) põe(V(0, f), q); }
          else if (bai && dir) põe(V(-99, -99), q);
        }
        est = nov;
      } const lin = new Map(); for (const [k, q] of est) { const v = k.split(',').map(Number); if (v[w]) continue; lin.set(k, q); } est = lin; }
      let n = 0; for (const q of est.values()) n += q; return Math.min(lim, n);
    }
    /** começa com uma linha por fio e vai passando casas de uma ponta para outra; nenhum fio encosta em si mesmo */
    function gerar(w, h, r) {
      const cam = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => y * w + x)), dono = new Array(w * h).fill(0).map((_, i) => (i / w) | 0);
      for (let n = 0; n < w * h * 60; n++) {
        const a = Math.floor(r() * h), A = cam[a], fim = r() < 0.5, p = fim ? A[A.length - 1] : A[0], l = lados(w, h, p).filter((j) => j >= 0 && dono[j] !== a), j = l[Math.floor(r() * l.length)]; if (j == null) continue;
        const B = cam[dono[j]]; if (B.length < 4 || A.length > w * 2.4 || (B[0] !== j && B[B.length - 1] !== j) || lados(w, h, j).filter((x) => x >= 0 && dono[x] === a).length !== 1) continue;
        B[0] === j ? B.shift() : B.pop(); dono[j] = a; fim ? A.push(j) : A.unshift(j);
      }
      const t = new Array(w * h).fill(0), ordem = baralho(cam, r); ordem.forEach((c, k) => { t[c[0]] = t[c[c.length - 1]] = k + 1; }); return { w, h, t, cam: ordem };
    }
    function novo(f) { const t = [...f.t].map((c) => parseInt(c, 36)); return { w: f.w, h: t.length / f.w, t, cam: {}, fim: false }; }
    const dono = (e, i) => { for (const k in e.cam) if (e.cam[k].includes(i)) return +k; return 0; };
    const ligado = (e, k) => { const c = e.cam[k]; return !!c && c.length > 1 && e.t[c[c.length - 1]] === +k; };
    const vazias = (e) => e.t.length - Object.values(e.cam).reduce((a, c) => a + c.length, 0) - [...new Set(e.t)].filter((k) => k).reduce((a, k) => a + e.t.filter((x, i) => x === k && !(e.cam[k] || []).includes(i)).length, 0);
    /** pega a casa i para continuar; devolve o número ou 0 */
    function pegar(e, i) { if (e.fim) return 0; const k = e.t[i] || dono(e, i); if (!k) return 0; if (e.t[i]) e.cam[k] = [i]; else e.cam[k].length = e.cam[k].indexOf(i) + 1; return k; }
    /** leva o fio k até a casa j. Corta o fio dos outros por onde passa. Devolve quantas casas andou */
    function levar(e, k, j) {
      let n = 0; const { w } = e, d = (a) => Math.abs(a % w - j % w) + Math.abs(((a / w) | 0) - ((j / w) | 0)), c = e.cam[k]; if (!c || j < 0) return 0; const z = c.indexOf(j); if (z >= 0) { n = z + 1 - c.length; c.length = z + 1; return n; }
      for (;;) { const p = c[c.length - 1]; if (p === j || ligado(e, k)) break; const q = lados(w, e.h, p).filter((x) => x >= 0 && !c.includes(x) && d(x) < d(p) && (!e.t[x] || e.t[x] === k)).sort((a, b) => (dono(e, a) ? 1 : 0) - (dono(e, b) ? 1 : 0))[0]; if (q == null) break; const o = dono(e, q); if (o && o !== k) { e.cam[o].length = e.cam[o].indexOf(q); if (e.cam[o].length < 2) delete e.cam[o]; } c.push(q); n++; }
      const ks = [...new Set(e.t)].filter((x) => x); e.fim = ks.every((x) => ligado(e, x)) && vazias(e) === 0; return n;
    }
    return { FASES: [], contar, gerar, novo, dono, ligado, vazias, pegar, levar };
  })();

  // ---------------------------------------------------------------- FORCA (sete erros, ou seis nas difíceis)
  const Palavra = (() => {
    const FASES = [{ tema: 'bicho' }, { tema: 'fruta' }, { tema: 'casa' }, { tema: 'lugar' }, { tema: 'oficio' }, { tema: 'curta', erros: 6 }, { tema: 'dito', erros: 6 }, { tema: 'oficio', erros: 5 }, { tema: 'curta', erros: 4 }];
    const pura = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    const novo = (palavra, erros = 7) => ({ palavra: palavra.toUpperCase(), pura: pura(palavra), tentou: [], erros: 0, max: erros, fim: false, ganhou: false });
    const mostra = (e, i) => !/[A-Z]/.test(e.pura[i]) || e.tentou.includes(e.pura[i]);
    function tentar(e, l) { if (e.fim || e.tentou.includes(l)) return null; e.tentou.push(l); const tem = [...e.pura].map((c, i) => (c === l ? i : -1)).filter((i) => i >= 0); if (!tem.length) e.erros++; if ([...e.pura].every((_, i) => mostra(e, i))) { e.fim = e.ganhou = true; } else if (e.erros >= e.max) e.fim = true; return tem; }
    return { FASES, pura, novo, mostra, tentar };
  })();

  // ---------------------------------------------------------------- CAMPO MINADO (a lápis, sem chute)
  const Borroes = (() => {
    const conta = (w, h, t, i) => roda8(w, h, i).filter((j) => t[j]).length;
    function abrirEm(w, h, t, aberto, i) { const f = [i], s = []; for (let k = 0; k < f.length; k++) { const c = f[k]; if (aberto.has(c) || t[c]) continue; aberto.add(c); s.push(c); if (!conta(w, h, t, c)) f.push(...roda8(w, h, c)); } return s; }
    /** resolve só por dedução: regra de um número e de dois números vizinhos. {ok, dois} */
    function provar(w, h, t, ini) {
      const ab = new Set(), mina = new Set(); let dois = 0; abrirEm(w, h, t, ab, ini);
      for (;;) {
        let fez = false; const R = [];
        for (const i of ab) { const n = conta(w, h, t, i); if (!n) continue; const v = roda8(w, h, i), l = v.filter((j) => !ab.has(j) && !mina.has(j)), f = n - v.filter((j) => mina.has(j)).length; if (!l.length) continue; if (f === 0) { l.forEach((j) => abrirEm(w, h, t, ab, j)); fez = true; } else if (f === l.length) { l.forEach((j) => mina.add(j)); fez = true; } else R.push([l, f]); }
        if (fez) continue; if (ab.size === w * h - t.filter((x) => x).length) return { ok: true, dois };
        for (const [a, fa] of R) { for (const [b, fb] of R) { if (a === b || b.length <= a.length || !a.every((j) => b.includes(j))) continue; const d = b.filter((j) => !a.includes(j)); if (fb === fa) { d.forEach((j) => abrirEm(w, h, t, ab, j)); fez = true; } else if (fb - fa === d.length) { d.forEach((j) => mina.add(j)); fez = true; } if (fez) break; } if (fez) { dois++; break; } }
        if (!fez) return { ok: false, dois };
      }
    }
    function gerar(w, h, n, r, minDois = 0) { for (let g = 0; g < 60000; g++) { const ini = ((h / 2) | 0) * w + ((w / 2) | 0), t = new Array(w * h).fill(0), perto = new Set([ini, ...roda8(w, h, ini)]); baralho(t.map((_, i) => i).filter((i) => !perto.has(i)), r).slice(0, n).forEach((i) => (t[i] = 1)); const p = provar(w, h, t, ini); if (p.ok && p.dois >= minDois) return { w, h, ini, t: t.join(''), dois: p.dois }; } return null; }
    function novo(f) { const t = [...f.t].map(Number), h = t.length / f.w, e = { w: f.w, h, t, ini: f.ini, ab: new Set(), marca: new Set(), borrou: new Set(), max: 3, fim: false, ganhou: false }; abrirEm(e.w, h, t, e.ab, f.ini); return e; }
    const num = (e, i) => conta(e.w, e.h, e.t, i);
    function abrir(e, i) { if (e.fim || e.ab.has(i) || e.marca.has(i) || e.borrou.has(i)) return null; if (e.t[i]) { e.borrou.add(i); if (e.borrou.size >= e.max) e.fim = true; return { borrao: i }; } const novas = abrirEm(e.w, e.h, e.t, e.ab, i); novas.forEach((j) => e.marca.delete(j)); if (e.ab.size === e.t.length - e.t.filter((x) => x).length) e.fim = e.ganhou = true; return { novas }; }
    function marcar(e, i) { if (e.fim || e.ab.has(i) || e.borrou.has(i)) return false; e.marca.has(i) ? e.marca.delete(i) : e.marca.add(i); return true; }
    return { FASES: [], provar, gerar, novo, num, abrir, marcar, roda8 };
  })();

  // ---------------------------------------------------------------- LIGUE OS PONTOS
  const Ligue = (() => {
    const rotulos = (tipo, n) => Array.from({ length: n }, (_, i) => (tipo === 'letra' ? String.fromCharCode(65 + i) : tipo === 'volta' ? n - i : tipo === 'dois' ? (i + 1) * 2 : tipo === 'tres' ? (i + 1) * 3 : i + 1).toString());
    const novo = (f, des) => ({ pts: des.pts, rot: rotulos(f.tipo, des.pts.length), n: 1, erros: 0, fim: false });
    function tocar(e, i) { if (e.fim || i < 0) return null; if (i === e.n) { e.n++; if (e.n === e.pts.length) e.fim = true; return true; } if (i < e.n) return null; e.erros++; return false; }
    return { FASES: [], rotulos, novo, tocar };
  })();

  const R = { sorte, baralho, lados, roda8, Labirinto, Sudoku, Caca, Pares, Palavra, Borroes, Ligue };
  if (typeof module !== 'undefined') module.exports = R; else Object.assign(raiz, { Papel: R, Labirinto, Sudoku, Caca, Pares, Palavra, Borroes, Ligue });
})(typeof window === 'undefined' ? globalThis : window);
