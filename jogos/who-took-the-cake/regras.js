// Rules, solver and hint engine. No DOM: runs in the page and in Node (tests, generator).
// Board: 4 columns, 3 to 5 rows, cells numbered left to right, top to bottom. true/1 = culprit.
const Regras = (() => {
  'use strict';
  const COL = 4;
  const OFICIOS = ['chef', 'florista', 'violinista', 'dentista', 'artista', 'astronauta', 'salva-vidas', 'jornalista', 'alpinista', 'eletricista'];
  const NOMES = ['Otto', 'Magda', 'Dora', 'Bento', 'Nina', 'Ziggy', 'Iris', 'Rosa', 'Sven', 'Luna', 'Felix', 'Tito', 'Kiko', 'Bruno', 'Clara', 'Gus', 'Pablo', 'Fifi', 'Juno', 'Coco', 'Yuri', 'Stella', 'Hugo', 'Leo', 'Marina', 'Pepe', 'Edna', 'Max', 'Greta', 'Theo', 'Alma', 'Pip', 'Heidi', 'Olga', 'Boris', 'Zelda', 'Rita', 'Ari', 'Nico', 'Wanda'];
  const oficioDe = (morador) => Math.floor(morador / 4);
  const pop = (x) => { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; };
  const casas = (m) => { const v = []; for (let i = 0; m; i++, m >>>= 1) if (m & 1) v.push(i); return v; };
  const lin = (i) => Math.floor(i / COL), col = (i) => i % COL;

  // ---- sets of cells, written as short codes: L2 row, C1 column, V7 neighbours of 7 (the 8 around),
  // A7/B7 above/below in the same column, E7/D7 left/right in the same row, O3 trade, X edge, Q corners, T everyone,
  // P3.7 listed people, W3.7 neighbours in common, Z3.7 cells strictly between
  function conjunto(cod, caso) {
    const n = caso.p.length, t = cod[0], a = cod.slice(1).split('.').map(Number), nl = n / COL; let m = 0;
    if (t === 'P') { for (const i of a) m |= 1 << i; return m; }
    if (t === 'W') return conjunto('V' + a[0], caso) & conjunto('V' + a[1], caso);
    for (let i = 0; i < n; i++) {
      const dl = lin(i) - lin(a[0]), dc = col(i) - col(a[0]); let s = false;
      if (t === 'L') s = lin(i) === a[0]; else if (t === 'C') s = col(i) === a[0];
      else if (t === 'V') s = i !== a[0] && Math.abs(dl) < 2 && Math.abs(dc) < 2;
      else if (t === 'A') s = !dc && dl < 0; else if (t === 'B') s = !dc && dl > 0; else if (t === 'E') s = !dl && dc < 0; else if (t === 'D') s = !dl && dc > 0;
      else if (t === 'O') s = oficioDe(caso.p[i]) === a[0];
      else if (t === 'X') s = !lin(i) || !col(i) || lin(i) === nl - 1 || col(i) === COL - 1;
      else if (t === 'Q') s = (!lin(i) || lin(i) === nl - 1) && (!col(i) || col(i) === COL - 1);
      else if (t === 'T') s = true;
      else if (t === 'Z') { const [x, y] = a; s = i > Math.min(x, y) && i < Math.max(x, y) && (lin(x) === lin(y) ? lin(i) === lin(x) : col(i) === col(x) && col(x) === col(y)); }
      if (s) m |= 1 << i;
    }
    return m;
  }

  // ---- a clue is "type|set|set or number|number|number"; compiled into three primitive constraints:
  // {k:0,m,lo,hi,par} count in m · {k:1,a,b,lo} |a|-|b| >= lo · {k:2,v} no innocent between two culprits along v
  const ler = (pista) => { const [t, s, ...r] = pista.split('|'); return { t, s, r }; };
  function compilar(pista, caso) {
    const { t, s, r } = ler(pista), nl = caso.p.length / COL, C = (c) => conjunto(c, caso), num = r.map(Number);
    const conta = (m, lo, hi, par = -1) => ({ k: 0, m, lo, hi, par }), dif = (a, b, lo) => ({ k: 1, a: a & ~b, b: b & ~a, lo });
    if (t === 'max' || t === 'min') { const v = [], q = s[0] === 'L' ? nl : COL, eu = C(s); for (let i = 0; i < q; i++) if (i !== +s.slice(1)) v.push(t === 'max' ? dif(eu, C(s[0] + i), 1) : dif(C(s[0] + i), eu, 1)); return v; }
    if (t === 'cada') return casas(C(s)).map((i) => conta(C('V' + i), 1, 32));
    const m = C(s), tam = pop(m);
    switch (t) {
      case '=': return [conta(m, num[0], num[0])];
      case 'i': return [conta(m, tam - num[0], tam - num[0])];
      case '>': return [conta(m, num[0], 32)];
      case '<': return [conta(m, 0, num[0])];
      case 'par': return [conta(m, 0, 32, 0)];
      case 'imp': return [conta(m, 0, 32, 1)];
      case 'dois': return [conta(m, 0, 32, 0)];           // a pair with the same verdict
      case 'um': return [conta(m, 1, 1)];                 // a pair with different verdicts
      case 'mais': return [dif(m, C(r[0]), 1)];
      case 'tanto': { const b = C(r[0]); return [dif(m, b, 0), dif(b, m, 0)]; }
      case 'se': { const [x, y] = s.slice(1).split('.'); return [dif(1 << y, 1 << x, 0)]; }
      case 'sub': return [conta(m, num[1], num[1]), conta(m & C(r[0]), num[2], num[2])];
      case 'juntos': return [{ k: 2, v: casas(m) }];
    }
    throw new Error('pista ' + pista);
  }
  /** sets to highlight: first and second */
  function realce(pista, caso) {
    const { t, s, r } = ler(pista), a = conjunto(s, caso);
    if (t === 'cada') { let b = 0; for (const i of casas(a)) b |= conjunto('V' + i, caso); return [a, b & ~a]; }
    return [a, ['mais', 'tanto', 'sub'].includes(t) ? conjunto(r[0], caso) : 0];
  }
  /** people a clue names as a reference point (neighbours OF Tito, above Tito), as a mask */
  function citados(pista) { const { s, r } = ler(pista); let m = 0; for (const c of [s, r[0] || '']) if ('VABEDWZ'.includes(c[0] || '-')) for (const i of c.slice(1).split('.')) m |= 1 << i; return m; }
  const cumpre = (cs, x) => cs.every((c) => {
    if (c.k === 0) { const n = pop(x & c.m); return n >= c.lo && n <= c.hi && (c.par < 0 || (n & 1) === c.par); }
    if (c.k === 1) return pop(x & c.a) - pop(x & c.b) >= c.lo;
    const v = c.v.filter((i) => x >> i & 1); return !v.length || c.v.indexOf(v[v.length - 1]) - c.v.indexOf(v[0]) === v.length - 1;
  });

  // ---- solver: depth-first with propagation. culp/inoc = masks already known. Returns a full solution or -1.
  function resolver(cs, culp, inoc, todos) {
    for (let mudou = true; mudou;) {
      mudou = false;
      for (const c of cs) {
        let fc = 0, fi = 0;
        if (c.k === 0) {
          const min = pop(culp & c.m), ab = c.m & ~culp & ~inoc, max = min + pop(ab);
          if (max < c.lo || min > c.hi) return -1;
          if (!ab) { if (c.par >= 0 && (min & 1) !== c.par) return -1; continue; }
          if (min === c.hi) fi = ab; else if (max === c.lo) fc = ab;
          else if (c.par >= 0 && !(ab & (ab - 1))) { if ((min & 1) === c.par) fi = ab; else fc = ab; }
        } else if (c.k === 1) {
          const folga = pop(c.a & ~inoc) - pop(c.b & culp) - c.lo;
          if (folga < 0) return -1;
          if (!folga) { fc = c.a & ~culp & ~inoc; fi = c.b & ~culp & ~inoc; }
        } else {
          let p = -1, u = -1; c.v.forEach((i, j) => { if (culp >> i & 1) { if (p < 0) p = j; u = j; } });
          for (let j = p + 1; j < u; j++) { const b = 1 << c.v[j]; if (inoc & b) return -1; if (!(culp & b)) fc |= b; }
        }
        if (fc) { culp |= fc; mudou = true; } if (fi) { inoc |= fi; mudou = true; }
      }
    }
    // branch on a cell of the tightest constraint
    let melhor = 0, custo = 99;
    for (const c of cs) { const ab = (c.k === 0 ? c.m : c.k === 1 ? c.a | c.b : c.v.reduce((s, i) => s | 1 << i, 0)) & ~culp & ~inoc; if (ab) { const n = pop(ab); if (n < custo) { custo = n; melhor = ab; } } }
    if (!melhor) return cumpre(cs, culp) ? culp : -1; // cells no clue mentions stay innocent in this model
    const b = melhor & -melhor, r = resolver(cs, culp | b, inoc, todos);
    return r >= 0 ? r : resolver(cs, culp, inoc | b, todos);
  }
  /** everything the constraints prove. Returns {culp, inoc, modelos}; masks hold only newly proven cells, or null if contradictory. */
  function provar(cs, culp, inoc, todos, so = todos) {
    const m0 = resolver(cs, culp, inoc, todos); if (m0 < 0) return null;
    let sim = m0, nao = ~m0 & todos, nc = 0, ni = 0; const modelos = [m0];
    let citadas = 0; for (const c of cs) citadas |= c.k === 0 ? c.m : c.k === 1 ? c.a | c.b : c.v.reduce((s, i) => s | 1 << i, 0);
    for (const i of casas(so & citadas & ~culp & ~inoc)) {
      const b = 1 << i; if (sim & b && nao & b) continue;
      const era = sim & b, m = era ? resolver(cs, culp, inoc | b, todos) : resolver(cs, culp | b, inoc, todos);
      if (m < 0) { if (era) nc |= b; else ni |= b; } else { sim |= m; nao |= ~m & todos; modelos.push(m); }
    }
    return { culp: nc, inoc: ni, modelos };
  }

  // ---- a game in progress: which cells are open, and what the open clues prove
  const todosDe = (caso) => (1 << caso.p.length) - 1;
  function abertas(caso, abertos) { const v = []; for (const i of casas(abertos)) if (caso.c[i]) v.push({ i, cs: compilar(caso.c[i], caso) }); return v; }
  const conhecido = (caso, abertos) => [caso.s & abertos, ~caso.s & abertos];
  function provaveis(caso, abertos) { const [c, n] = conhecido(caso, abertos); return provar(abertas(caso, abertos).flatMap((x) => x.cs), c, n, todosDe(caso)); }
  const toca = (cs) => cs.reduce((s, c) => s | (c.k === 0 ? c.m : c.k === 1 ? c.a | c.b : c.v.reduce((q, i) => q | 1 << i, 0)), 0);
  /** smallest group of clues that proves something: {largura, culp, inoc, grupos: [{pistas, culp, inoc}]}; largura 4 = four or more */
  function passoMinimo(caso, abertos, limite = 3, primeiro = false) {
    const [c, n] = conhecido(caso, abertos), todos = todosDe(caso), livre = todos & ~abertos;
    const at = abertas(caso, abertos).map((x) => ({ ...x, alvo: toca(x.cs) & livre })).filter((x) => x.alvo);
    const testar = (g, out) => { const r = provar(g.flatMap((x) => x.cs), c, n, todos); if (r && (r.culp | r.inoc)) { out.culp |= r.culp; out.inoc |= r.inoc; out.grupos.push({ pistas: g.map((x) => x.i), culp: r.culp, inoc: r.inoc }); } };
    for (let w = 1; w <= limite; w++) {
      const out = { largura: w, culp: 0, inoc: 0, grupos: [] };
      const ir = (g, de, alvo) => {
        if (primeiro && out.grupos.length) return;
        if (g.length === w) { testar(g, out); return; }
        for (let j = de; j < at.length; j++) { if (g.length && w === 2 && !(at[j].alvo & alvo)) continue; ir([...g, at[j]], j + 1, alvo | at[j].alvo); }
      };
      ir([], 0, 0); if (out.grupos.length) return out;
    }
    // more than `limite`: drop clues one at a time from the whole set while something is still proven
    const r = provar(at.flatMap((x) => x.cs), c, n, todos); if (!r || !(r.culp | r.inoc)) return null;
    const alvo = casas(r.culp | r.inoc)[0], b = 1 << alvo; let g = at;
    for (const x of at) { const h = g.filter((y) => y !== x), q = provar(h.flatMap((y) => y.cs), c, n, todos, b); if (q && (q.culp | q.inoc) & b) g = h; }
    return { largura: Math.max(limite + 1, g.length), culp: r.culp & b, inoc: r.inoc & b, grupos: [{ pistas: g.map((x) => x.i), culp: r.culp & b, inoc: r.inoc & b }] };
  }
  /** play the case the way a careful person does (always the easiest step). Returns the measured difficulty. */
  function medir(caso) {
    const todos = todosDe(caso); let ab = 1 << caso.i; const larguras = [];
    while (ab !== todos) { const p = passoMinimo(caso, ab); if (!p) return null; const v = casas(p.culp | p.inoc); larguras.push(p.largura); ab |= 1 << v[0]; }
    const q = (w) => larguras.filter((x) => x === w).length;
    return { larguras, max: Math.max(...larguras), w2: q(2), w3: q(3), pontos: larguras.reduce((s, w) => s + [0, 1, 3, 7, 14][Math.min(w, 4)], 0) };
  }
  /** verdict on a player's mark: 'certo' | 'contra' (clues prove the opposite) | 'cedo' (not provable yet) */
  function julgar(caso, abertos, casa, culpa) {
    const r = provaveis(caso, abertos), b = 1 << casa; if (!r || !((r.culp | r.inoc) & b)) return 'cedo';
    return !!(r.culp & b) === !!culpa ? 'certo' : 'contra';
  }

  // ---- clue text. [a:...] and [b:...] mark the words tied to the first and second highlighted set
  const TX = {
    pt: {
      of: ['chef', 'florista', 'violinista', 'dentista', 'artista', 'astronauta', 'salva-vidas', 'jornalista', 'alpinista', 'eletricista'],
      ofs: ['chefs', 'floristas', 'violinistas', 'dentistas', 'artistas', 'astronautas', 'salva-vidas', 'jornalistas', 'alpinistas', 'eletricistas'],
    },
    en: {
      of: ['chef', 'florist', 'violinist', 'dentist', 'artist', 'astronaut', 'lifeguard', 'reporter', 'climber', 'electrician'],
      ofs: ['chefs', 'florists', 'violinists', 'dentists', 'artists', 'astronauts', 'lifeguards', 'reporters', 'climbers', 'electricians'],
    },
  };
  const letra = (c) => 'ABCD'[c];
  function onde(cod, caso, eu, lg, mr = 'a') {
    const t = cod[0], a = cod.slice(1).split('.').map(Number), N = (i) => NOMES[caso.p[i]], mim = a[0] === eu, pt = lg === 'pt', q = (x) => `[${mr}:${x}]`;
    switch (t) {
      case 'L': return q(pt ? `na linha ${a[0] + 1}` : `in row ${a[0] + 1}`);
      case 'C': return q(pt ? `na coluna ${letra(a[0])}` : `in column ${letra(a[0])}`);
      case 'V': return q(pt ? (mim ? 'entre meus vizinhos' : `entre os vizinhos de ${N(a[0])}`) : mim ? 'among my neighbors' : `among ${pos(N(a[0]))} neighbors`);
      case 'A': return q(pt ? `acima de ${mim ? 'mim' : N(a[0])}` : `above ${mim ? 'me' : N(a[0])}`);
      case 'B': return q(pt ? `abaixo de ${mim ? 'mim' : N(a[0])}` : `below ${mim ? 'me' : N(a[0])}`);
      case 'E': return q(pt ? (mim ? 'à minha esquerda' : `à esquerda de ${N(a[0])}`) : `to the left of ${mim ? 'me' : N(a[0])}`);
      case 'D': return q(pt ? (mim ? 'à minha direita' : `à direita de ${N(a[0])}`) : `to the right of ${mim ? 'me' : N(a[0])}`);
      case 'O': return q(pt ? `entre ${TX.pt.ofs[a[0]]}` : `among the ${TX.en.ofs[a[0]]}`);
      case 'X': return q(pt ? 'na borda' : 'on the edge');
      case 'Q': return q(pt ? 'nos 4 cantos' : 'in the 4 corners');
      case 'T': return q(pt ? 'ao todo' : 'in total');
      case 'P': { const v = a.map(N), u = v.pop(); return (pt ? 'neste grupo: ' : 'in this group: ') + q(`${v.join(', ')} ${pt ? 'e' : 'and'} ${u}`); }
      case 'W': { const [x, y] = a.map(N); return q(pt ? `entre os vizinhos em comum de ${x} e ${y}` : `among the neighbors ${x} and ${y} share`); }
      case 'Z': { const [x, y] = a.map(N); return q(pt ? `nas casas entre ${x} e ${y}` : `on the cards between ${x} and ${y}`); }
    }
    return '';
  }
  const pos = (n) => (n.endsWith('s') ? n + '’' : n + '’s');
  /** "exactly 1 of them ..." predicate for the second set of a `sub` clue */
  function eh(cod, caso, eu, lg, um) {
    const t = cod[0], a = +cod.slice(1), n = NOMES[caso.p[a]], pt = lg === 'pt', mim = a === eu; let x;
    if (t === 'V') x = pt ? (um ? `é ${mim ? 'meu vizinho' : 'vizinho de ' + n}` : `são ${mim ? 'meus vizinhos' : 'vizinhos de ' + n}`) : um ? `is ${mim ? 'my' : pos(n)} neighbor` : `are ${mim ? 'my' : pos(n)} neighbors`;
    else if (t === 'O') x = pt ? (um ? `é ${TX.pt.of[a]}` : `são ${TX.pt.ofs[a]}`) : um ? `is a${/^[aeiou]/.test(TX.en.of[a]) ? 'n' : ''} ${TX.en.of[a]}` : `are ${TX.en.ofs[a]}`;
    else x = (pt ? (um ? 'está ' : 'estão ') : um ? 'is ' : 'are ') + onde(cod, caso, eu, lg).slice(3, -1);
    return `[b:${x}]`;
  }
  function falar(caso, eu, lg = 'en') {
    if (!caso.c[eu]) return '';
    const { t, s, r } = ler(caso.c[eu]), pt = lg === 'pt', w = onde(s, caso, eu, lg), k = +r[0], tam = pop(conjunto(s, caso));
    const cum = (n) => (pt ? (n === 1 ? 'cúmplice' : 'cúmplices') : n === 1 ? 'culprit' : 'culprits'), ino = (n) => (pt ? (n === 1 ? 'inocente' : 'inocentes') : n === 1 ? 'innocent' : 'innocents');
    const ha = (n) => (pt ? 'Há' : n === 1 ? 'There is' : 'There are'), par = () => s.slice(1).split('.').map((i) => NOMES[caso.p[i]]);
    switch (t) {
      case '=': return k === 0 ? (pt ? `Não há cúmplices ${w}.` : `There are no culprits ${w}.`) : k === tam ? (pt ? `Só há cúmplices ${w}.` : `There are only culprits ${w}.`) : pt ? `Há exatamente ${k} ${cum(k)} ${w}.` : `${ha(k)} exactly ${k} ${cum(k)} ${w}.`;
      case 'i': return pt ? `Há exatamente ${k} ${ino(k)} ${w}.` : `${ha(k)} exactly ${k} ${ino(k)} ${w}.`;
      case '>': return pt ? `Há pelo menos ${k} ${cum(k)} ${w}.` : `${ha(k)} at least ${k} ${cum(k)} ${w}.`;
      case '<': return pt ? `Há no máximo ${k} ${cum(k)} ${w}.` : `${ha(k)} at most ${k} ${cum(k)} ${w}.`;
      case 'par': return pt ? `O número de cúmplices ${w} é par (0 também é par).` : `The number of culprits ${w} is even (0 is even too).`;
      case 'imp': return pt ? `O número de cúmplices ${w} é ímpar.` : `The number of culprits ${w} is odd.`;
      case 'dois': { const [x, y] = par(); return pt ? `[a:${x} e ${y}] têm o mesmo veredito.` : `[a:${x} and ${y}] have the same verdict.`; }
      case 'um': { const [x, y] = par(); return pt ? `[a:${x} e ${y}] têm vereditos diferentes.` : `[a:${x} and ${y}] have different verdicts.`; }
      case 'se': { const [x, y] = par(); return pt ? `Se [a:${x}] é cúmplice, [a:${y}] também é.` : `If [a:${x}] is a culprit, so is [a:${y}].`; }
      case 'max': case 'min': { const L = s[0] === 'L', n = +s.slice(1), m = t === 'max'; return pt ? `[a:A ${L ? 'linha ' + (n + 1) : 'coluna ' + letra(n)}] tem ${m ? 'mais' : 'menos'} cúmplices do que qualquer outra ${L ? 'linha' : 'coluna'}.` : `[a:${L ? 'Row ' + (n + 1) : 'Column ' + letra(n)}] has ${m ? 'more' : 'fewer'} culprits than any other ${L ? 'row' : 'column'}.`; }
      case 'cada': { const o = +s.slice(1); return pt ? `Cada [a:${TX.pt.of[o]}] tem pelo menos 1 [b:vizinho] cúmplice.` : `Every [a:${TX.en.of[o]}] has at least 1 culprit [b:neighbor].`; }
      case 'mais': case 'tanto': {
        const m = t === 'mais';
        if (s[0] === 'V' && r[0][0] === 'V') {
          const [x, y] = [+s.slice(1), +r[0].slice(1)], nx = NOMES[caso.p[x]], ny = NOMES[caso.p[y]];
          if (pt) return m ? `${x === eu ? '[a:Eu] tenho' : `[a:${nx}] tem`} mais vizinhos cúmplices do que [b:${y === eu ? 'eu' : ny}].` : `${x === eu ? '[a:Eu] tenho' : `[a:${nx}] tem`} tantos vizinhos cúmplices quanto [b:${y === eu ? 'eu' : ny}].`;
          return m ? `${x === eu ? '[a:I] have' : `[a:${nx}] has`} more culprit neighbors than [b:${y === eu ? 'I do' : ny}].` : `${x === eu ? '[a:I] have' : `[a:${nx}] has`} exactly as many culprit neighbors as [b:${y === eu ? 'I do' : ny}].`;
        }
        const z = onde(r[0], caso, eu, lg, 'b');
        if (pt) return m ? `Há mais cúmplices ${w} do que ${z}.` : `Há o mesmo número de cúmplices ${w} e ${z}.`;
        return m ? `There are more culprits ${w} than ${z}.` : `There are exactly as many culprits ${w} as ${z}.`;
      }
      case 'sub': {
        const [a, b] = [+r[1], +r[2]], e = eh(r[0], caso, eu, lg, b < 2);
        if (pt) return `Há exatamente ${a} cúmplices ${w}, e ${b ? `só ${b}` : 'nenhum'} deles ${e}.`;
        return `There are exactly ${a} culprits ${w}, and ${b ? `only ${b}` : 'none'} of them ${e}.`;
      }
      case 'juntos': return pt ? `${w.replace('na ', 'Na ')}, não há nenhum inocente entre dois cúmplices.` : `${w.replace('in ', 'In ')}, no innocent stands between two culprits.`;
    }
    return '';
  }
  // ---- packed form used by casos.js: level;solution;start;residents;clues
  const guardar = (c) => [c.n, c.s.toString(36), c.i, c.p.map((x) => x.toString(36).padStart(2, '0')).join(''), c.c.join('~')].join(';');
  const abrir = (tx) => { const [n, s, i, p, c] = tx.split(';'); return { n: +n, s: parseInt(s, 36), i: +i, p: p.match(/../g).map((x) => parseInt(x, 36)), c: c.split('~') }; };
  return { guardar, abrir, COL, OFICIOS, NOMES, TX, oficioDe, pop, casas, lin, col, conjunto, compilar, realce, citados, cumpre, resolver, provar, provaveis, passoMinimo, medir, julgar, falar, todosDe, ler, toca };
})();
if (typeof module !== 'undefined') module.exports = Regras;
