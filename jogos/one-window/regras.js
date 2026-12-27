// One Window: the street as a deterministic simulation, plus the witness that proves each case.
// No DOM. Same seed, same night, always. The witness only reads what people visibly did (p.log).
(function (raiz) {
  'use strict';
  const W = 2400, DT = 1 / 20;
  const sorte = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };

  // Depth: 0 = foot of the buildings, 200 = our side. Pavements at both ends, road between.
  const GEO = {
    predios: { postes: [[300, 0], [880, 0], [1500, 0], [2120, 0], [590, 1], [1200, 1], [1810, 1]], faixas: [760, 1660], pocas: [[1290, 0], [1960, 0], [850, 1], [2050, 1]], bancos: [[470, 0], [1800, 0], [340, 1], [1440, 1]], vitrines: [140, 640, 1090, 1600, 2270], portas: [240, 1190, 2200] },
    teatro: { postes: [[420, 0], [1000, 0], [1580, 0], [2160, 0], [300, 1], [900, 1], [1500, 1], [2100, 1]], faixas: [680, 1820], pocas: [[800, 0], [1700, 0], [480, 1], [1350, 1]], bancos: [[1260, 0], [2280, 0], [1050, 1], [1960, 1]], vitrines: [200, 560, 1130, 1450, 2030], portas: [330, 1350, 1930] },
    estacao: { postes: [[250, 0], [930, 0], [1470, 0], [2150, 0], [560, 1], [1200, 1], [1840, 1]], faixas: [820, 1580], pocas: [[380, 0], [2020, 0], [960, 1], [1690, 1]], bancos: [[600, 0], [1350, 0], [380, 1], [2060, 1]], vitrines: [120, 730, 1080, 1700, 2290], portas: [500, 1200, 1900] },
    porto: { postes: [[350, 0], [980, 0], [1620, 0], [2230, 0], [650, 1], [1300, 1], [1950, 1]], faixas: [520, 1480], pocas: [[830, 0], [1840, 0], [420, 1], [1120, 1], [2130, 1]], bancos: [[1170, 0], [2050, 0], [900, 1], [1680, 1]], vitrines: [180, 700, 1350, 1740, 2330], portas: [270, 1080, 1950] },
    praca: { postes: [[270, 0], [860, 0], [1540, 0], [2130, 0], [480, 1], [1200, 1], [1920, 1]], faixas: [980, 1420], pocas: [[640, 0], [1760, 0], [700, 1], [1650, 1]], bancos: [[430, 0], [1100, 0], [1980, 0], [330, 1], [1800, 1], [2080, 1]], vitrines: [130, 560, 1310, 1660, 2290], portas: [200, 1250, 2220] },
  };

  // min = times the target must be seen doing it; nao = sightings that rule someone out
  const HABITOS = {
    poste: { min: 3, nao: 2 }, faixa: { min: 2, nao: 1 }, poca: { min: 2, nao: 1 }, guarda: { min: 2, nao: 1, guarda: 1 }, relogio: { min: 2, nao: 2, sino: 1 },
    tras: { min: 4, nao: 2 }, banco: { min: 2, nao: 1 }, tira: { min: 3, nao: 2 }, afaga: { min: 2, nao: 1, caes: 1 }, espelho: { min: 2, nao: 1 }, jornal: { min: 3, nao: 2 },
    seco: { min: 3, nao: 2, chuva: 1 }, abre: { min: 3, nao: 2, chuva: 1 }, avesso: { min: 6, nao: 3, chuva: 1 }, chapeu: { min: 2, nao: 1, chuva: 1 },
    escuro: { min: 2, nao: 1, apagao: 1 }, fosforo: { min: 2, nao: 1, apagao: 1 }, bengala: { min: 4, nao: 3 }, manca: { min: 4, nao: 3 }, finge: { min: 2, nao: 1, guarda: 1 },
    segue: { min: 6, nao: 3 }, mala: { min: 3, nao: 1 }, troca: { min: 2, nao: 1 },
  };
  // One pair of hands, one way of walking.
  const GRUPOS = [['seco', 'abre', 'avesso'], ['manca', 'finge'], ['bengala', 'jornal', 'mala', 'troca'], ['escuro', 'fosforo'], ['segue', 'poste'], ['segue', 'faixa'], ['segue', 'guarda'], ['segue', 'banco'], ['segue', 'espelho'], ['segue', 'afaga'], ['segue', 'troca'], ['segue', 'mala'], ['segue', 'relogio'], ['segue', 'chapeu'], ['segue', 'escuro'], ['segue', 'fosforo'], ['troca', 'guarda'], ['chapeu', 'abre'], ['guarda', 'finge']];
  const combina = (hs) => !GRUPOS.some((g) => g.filter((h) => hs.includes(h)).length > 1);

  const CORPOS = ['sobretudo', 'terno', 'vestido', 'saia', 'capa', 'colete'];
  const CHAPEUS = { sobretudo: ['fedora', 'coco', 'boina'], terno: ['fedora', 'coco', 'cartola', 'palheta'], vestido: ['larga', 'cloche', 'coque'], saia: ['cloche', 'larga', 'coque', 'boina'], capa: ['cartola', 'larga', 'fedora'], colete: ['boina', 'coco', 'palheta'] };
  const DETALHES = ['cachecol', 'fita', 'luvas', 'cinto', 'flor'];

  function criar(caso, semente) {
    const r = sorte(semente * 7919 + 13), ent = (a, b) => a + r() * (b - a), um = (v) => v[Math.floor(r() * v.length)];
    const A = caso.de || 0, B = caso.ate || W, geo = GEO[caso.cena], pistas = caso.pistas.map((c) => ({ h: c[0], nao: !!c[1] })), n = caso.n;
    const nomes = pistas.map((c) => c.h), amb = Object.keys(HABITOS).filter((h) => { const q = HABITOS[h]; return (!q.guarda || caso.guarda) && (!q.sino || caso.sinos?.length) && (!q.caes || caso.caes) && (!q.chuva || caso.chuva?.length) && (!q.apagao || caso.apagoes?.length); });
    const gente = [], alvo = Math.floor(r() * n), base = { corpo: um(CORPOS), alt: 1, larg: 1 }; base.chapeu = um(CHAPEUS[base.corpo].filter((c) => c !== 'coque')); base.detalhe = um(DETALHES);
    let seguidores = 0, pares = 0;
    for (let i = 0; i < n; i++) {
      const h = {}, corpo = caso.iguais ? base.corpo : um(CORPOS);
      if (i === alvo) pistas.forEach((c) => { if (!c.nao) h[c.h] = true; });
      else {
        // Decoys keep some of the clues, never all of them.
        const k = pistas.length, sorteio = r(), falta = Math.floor(r() * k); let cumpre;
        if (k > 1 && sorteio < 0.42) cumpre = pistas.map((_, j) => j !== falta);
        else if (k > 2 && sorteio < 0.65) cumpre = pistas.map((_, j) => j === falta);
        else cumpre = pistas.map(() => false);
        pistas.forEach((c, j) => { if (cumpre[j] !== c.nao) h[c.h] = true; });
        if (h.segue && ++seguidores > 2) delete h.segue;
        if (h.troca) delete h.troca;
        // A little life that has nothing to do with the note.
        for (const x of amb) if (!nomes.includes(x) && !['segue', 'troca', 'finge', 'avesso', 'escuro'].includes(x) && r() < (['abre'].includes(x) ? 0.4 : 0.07) && combina([...Object.keys(h), x])) h[x] = true;
      }
      const lado = r() < 0.5 ? 0 : 1, faixaZ = [ent(16, 46), ent(154, 188)];
      const p = {
        id: i, h, corpo, chapeu: caso.iguais ? base.chapeu : um(CHAPEUS[corpo]), detalhe: caso.iguais ? base.detalhe : um(DETALHES), alt: caso.iguais ? 1 : ent(0.93, 1.08), larg: caso.iguais ? 1 : ent(0.88, 1.18), passada: (caso.iguais ? 33 : ent(30, 36)) * (corpo === 'vestido' || corpo === 'saia' ? 0.92 : 1), inclina: caso.iguais ? 0.04 : ent(0, 0.1),
        v: ent(43, 57), lado, zs: faixaZ, x: ent(A + 80, B - 80), z: faixaZ[lado], dir: r() < 0.5 ? 1 : -1, f: ent(0, 6), fila: [], a: null, g: null, oculto: 0, log: [], alt2: r() < 0.5, tras: ent(1, 5), cont: ent(0, 2.5), andou: 0, vistos: {}, item: null, gc: false, aberto: false, cao: false, mancando: false, tt: 9,
      };
      if (h.chapeu || h.tira) { if (p.chapeu === 'coque') p.chapeu = 'cloche'; } if (h.chapeu) p.chapeu2 = um(['fedora', 'cartola', 'larga', 'palheta', 'boina', 'coco'].filter((c) => c !== p.chapeu));
      if (h.bengala) p.item = 'bengala'; else if (h.jornal) p.item = 'jornal'; else if (h.mala || h.troca) p.item = 'mala';
      else { const x = r(); const perto = nomes.includes('bengala') ? 'bengala' : nomes.includes('jornal') ? 'jornal' : nomes.includes('mala') || nomes.includes('troca') ? 'mala' : null; p.item = perto && x < 0.4 ? perto : x < 0.5 ? null : x < 0.66 ? 'mala' : x < 0.78 ? 'bengala' : x < 0.88 ? 'bolsa' : null; }
      if (h.seco || h.abre || h.avesso) p.gc = true;
      else if (nomes.some((q) => ['seco', 'avesso'].includes(q)) && r() < 0.6 && combina([...Object.keys(h), 'abre'])) { p.gc = true; h.abre = true; }
      if (h.avesso) p.aberto = true;
      if (nomes.includes('finge') && !h.finge && i !== alvo && r() < 0.35) h.manca = true;
      p.mancando = !!h.manca;
      gente.push(p);
    }
    // Pairs that swap cases: the target and a decoy who fails something else, then a second pair.
    if (nomes.includes('troca')) {
      const livres = gente.filter((p) => p.id !== alvo && !p.h.segue && !p.h.guarda && !p.h.mala && !p.h.jornal && !p.h.bengala && pistas.some((c) => c.h !== 'troca' && !!p.h[c.h] === c.nao));
      const casar = (a, b) => { if (!a || !b) return; for (const p of [a, b]) { p.h.troca = true; p.item = 'mala'; } a.par = b; b.par = a; b.x = Math.max(A + 80, Math.min(B - 80, a.x + (a.x > (A + B) / 2 ? -1 : 1) * ent(200, 380))); a.tt = b.tt = 9 + pares++ * 11; a.lider = true; };
      casar(gente[alvo], livres.pop()); casar(livres.pop(), livres.pop());
    }
    if (nomes.includes('segue') || gente.some((p) => p.h.segue)) {
      const livres = gente.filter((p) => !p.h.segue && !p.h.guarda && !p.h.troca && p.id !== alvo);
      for (const p of gente.filter((q) => q.h.segue)) { const q = livres.pop(); if (!q) { delete p.h.segue; continue; } p.segue = q; q.lider2 = true; p.x = q.x; p.lado = q.lado; p.z = q.z; }
    }
    let caes = caso.caes || 0; for (const p of gente) if (caes && p.id !== alvo && !p.h.segue && !p.h.afaga && !p.h.troca && !p.h.guarda) { p.cao = true; if (p.item === 'mala' && !p.h.mala) p.item = null; caes--; }
    let G = null;
    if (caso.guarda) { G = { id: n, h: {}, guarda: true, corpo: 'farda', chapeu: 'quepe', detalhe: 'botoes', alt: 1.08, larg: 1.15, passada: 33, inclina: 0, v: 33, lado: 0, zs: [30, 170], x: ent(700, 1700), z: 30, dir: 1, f: 0, fila: [], a: null, g: null, oculto: 0, log: [], alt2: false, tras: 9, cont: 1, andou: 0, vistos: {}, item: 'lanterna', gc: false, aberto: false, cao: false, mancando: false, tt: 1e9 }; gente.push(G); }

    const S = { W, A, B, t: 0, dur: caso.dur, geo, gente, alvo, pistas, G, chove: 0, chovendo: false, mudou: -9, garoa: caso.chuva ? 0 : 0.45, escuro: false, sinoEm: -9, carros: [], ev: [], caso, semente };
    const reg = (p, h, ok) => { if (!p.oculto && p.x > -10 && p.x < W + 10) p.log.push([S.t, h, ok]); };
    const agir = (p, nome, d) => { p.a = { n: nome, t: 0, d }; if (['parada', 'poste', 'relogio', 'espelho', 'afaga', 'escuro', 'fosforo'].includes(nome)) reg(p, 'mala', p.item === 'mala' && !!p.h.mala); };
    const gesto = (p, nome, d) => { p.g = { n: nome, t: 0, d }; };
    const perto = (p, v, d) => v.some((q) => (Array.isArray(q) ? q[1] === p.lado && Math.abs(q[0] - p.x) < d : Math.abs(q - p.x) < d));
    const cruzarEm = (p, x) => { p.fila.push({ t: 'ir', x }, { t: 'cruz' }); };
    const dentro = geo.faixas.filter((f) => f > A + 60 && f < B - 60);
    const vaga = (p, d) => { const outros = gente.filter((q) => q !== p && q.xc != null && (q.cruza || q.fila.some((e) => e.t === 'cruz')) && S.t - q.tc < 14).map((q) => q.xc); let m = d, md = -1; const base = dentro.reduce((a, b) => (Math.abs(b - p.x) < Math.abs(a - p.x) ? b : a)); for (let i = 0; i < 5; i++) { const x = ((d + 52 + i * 23) % 104) - 52, k = Math.min(60, ...outros.map((o) => Math.abs(o - base - x))); if (k > md + 1) { md = k; m = x; } } p.xc = base + m; p.tc = S.t; return m; };
    function pontoDeCruzar(p) {
      if (!p.h.faixa) return dentro.reduce((a, b) => (Math.abs(b - p.x) < Math.abs(a - p.x) ? b : a)) + vaga(p, ent(-52, 52));
      let x = p.x + p.dir * ent(20, 90); for (const f of geo.faixas) if (Math.abs(x - f) < 150) x = f + (x < f ? -1 : 1) * ent(155, 200); return Math.max(A + 70, Math.min(B - 70, x));
    }
    function planejar(p) {
      p.alt2 = !p.alt2;
      if (!p.alt2 && !(p.h.guarda && G && Math.abs(G.x - p.x) < 260)) return cruzarEm(p, pontoDeCruzar(p));
      let s = r() < 0.75 ? p.dir : -p.dir; if (p.x < A + 420) s = 1; if (p.x > B - 420) s = -1;
      const x = Math.max(A + 60, Math.min(B - 60, p.x + s * (p.guarda ? ent(500, 1100) : ent(380, 900))));
      if (!p.guarda && r() < 0.6) { const m = p.x + (x - p.x) * ent(0.3, 0.7); if (![...geo.postes.map((q) => q[0]), ...geo.bancos.map((q) => q[0]), ...geo.vitrines].some((q) => Math.abs(q - m) < 60)) p.fila.push({ t: 'ir', x: m }, { t: 'parar', d: ent(1.3, 2.4) }); }
      p.fila.push({ t: 'ir', x });
      if (p.lado === 0 && !p.guarda && !p.lider2 && !p.par && p.id !== alvo && r() < 0.14) { p.fila.pop(); p.fila.push({ t: 'ir', x: um(geo.portas.filter((v) => v > A && v < B)) }, { t: 'porta' }); }
    }
    // Walking past something: some people cannot help themselves.
    function passou(p, a, b) {
      const por = (x) => (a - x) * (b - x) <= 0 && a !== b && a !== x, livre = !p.segue;
      for (const [x, l] of geo.postes) if (l === p.lado && por(x)) { if (p.h.poste && livre) { p.x = x; agir(p, 'poste', 1.8); } reg(p, 'poste', !!p.h.poste && livre); }
      for (const [x, l] of geo.pocas) if (l === p.lado && por(x - p.dir * 26)) { if (p.h.poca) p.pulo = { t: 0, d: 54 / (p.v * 1.65) }; else S.ev.push({ n: 'pocada', x, z: p.z, t: S.t }); reg(p, 'poca', !!p.h.poca); }
      for (const [x, l] of geo.bancos) if (l === p.lado && por(x)) { if (p.h.banco && livre) { p.x = x + (p.id % 2 ? 13 : -13); agir(p, 'banco', 3.6); } reg(p, 'banco', !!p.h.banco && livre); }
      if (p.lado === 0) for (const x of geo.vitrines) if (por(x)) { if (p.h.espelho && livre) { p.x = x; agir(p, 'espelho', 2.1); } reg(p, 'espelho', !!p.h.espelho && livre); }
    }
    function andar(p, dx, dz) {
      const a = p.x; p.x += dx; p.z += dz; const d = Math.hypot(dx, dz * 1.2); p.f += d / p.passada * Math.PI; p.andou += DT; if (Math.abs(dx) > 0.05) p.dir = Math.sign(dx); p.anda = d > 0.2;
      if (dz && (p.z - 100) * (p.z - dz - 100) <= 0 && p.z !== 100) reg(p, 'faixa', !geo.faixas.some((f) => Math.abs(f - p.x) < 62));
      if (dx && !p.cruza) passou(p, a, p.x);
    }
    // Nobody starts or stops dead: ease in, ease out before a stop, and hang back behind someone going the same way.
    const adiante = (p, v, d) => v.some((q) => { const x = Array.isArray(q) ? (q[1] === p.lado ? q[0] : null) : q; return x != null && (x - p.x) * p.dir > 0 && (x - p.x) * p.dir < d; });
    function ritmo(p) {
      const e = p.fila[0], falta = e?.t === 'ir' && p.fila[1]?.t !== 'cruz' ? Math.abs(e.x - p.x) : 99, para = !p.segue && !p.pulo && !p.cruza && ((p.h.poste && adiante(p, geo.postes, 13)) || (p.h.banco && adiante(p, geo.bancos, 13)) || (p.h.espelho && !p.lado && adiante(p, geo.vitrines, 13)));
      let alvo = para || falta < 12 ? 0.5 : 1; if (!p.cruza && !p.par && !p.guarda) for (const q of gente) { const d = (q.x - p.x) * p.dir; if (q !== p && q !== p.segue && !q.oculto && !q.cruza && q.lado === p.lado && q.dir === p.dir && d > 0 && d < 48 && Math.abs(q.z - p.z) < 32) { alvo = Math.min(alvo, 0.6); break; } }
      return p.rit += (alvo - p.rit) * (alvo < p.rit ? 0.4 : 0.24);
    }
    function mover(p) {
      if (!p.andou1) p.rit = 0.3; p.andou1 = p.anda;
      p.ax = p.x; p.az = p.z; p.af = p.f; p.anda = false;
      if (p.g && (p.g.t += DT) >= p.g.d) p.g = null;
      if (p.pulo && (p.pulo.t += DT) >= p.pulo.d) p.pulo = null;
      if (p.gcEm && S.t >= p.gcEm) { p.gcEm = 0; p.aberto = p.h.avesso ? !S.chovendo : p.h.abre ? S.chovendo : false; }
      if (p.oculto) { p.oculto -= DT; if (p.oculto <= 0) { p.oculto = 0; if (p.h.guarda && G && G.lado === p.lado && Math.abs(G.x - p.x) < 340) p.oculto = 1; else p.nasce = S.t; } return; }
      if (p.segue) {
        const q = p.segue, hist = q.hist || [], k = hist.length - 1 - 38; if (k < 1) return; const e = hist[k];
        p.lado = e[2]; p.cruza = e[3]; const dx = e[0] - p.x, dz = e[1] + 3 - p.z; if (Math.abs(dx) + Math.abs(dz) > 0.02) andar(p, dx, dz); gestos(p); return;
      }
      if (p.h.guarda && G && !p.cruza && !G.cruza && G.lado === p.lado && Math.abs(G.x - p.x) < 135 && S.t > (p.fuga || 0)) {
        const s = Math.sign(p.x - G.x) || 1;
        if (p.dir !== s || p.a) { reg(p, 'guarda', true); p.a = null; p.fila = []; p.fuga = S.t + 3; p.dir = s; gesto(p, 'pressa', 5); const x = p.x + s * ent(420, 650); if (x < 60 || x > W - 60) p.fila.push({ t: 'ir', x: s < 0 ? -50 : W + 50 }, { t: 'sumir', d: 3 }); else p.fila.push({ t: 'ir', x }); p.alt2 = true; }
      }
      if (p.a) { p.a.t += DT; if (p.a.n === 'banco') { const zb = p.lado ? 183 : 17; p.zb = zb; } if (p.a.n === 'escuro' || p.a.n === 'fosforo' ? !S.escuro : p.a.t >= p.a.d) { if (p.a.n === 'troca') p.fila = []; if (p.a.n === 'chapeu') p.ultimoChapeu = S.t; p.a = null; } return; }
      if (p.par && p.lider && S.t > p.tt && !p.cruza && !p.par.cruza && !p.par.a && !p.par.oculto) {
        let x = Math.max(A + 120, Math.min(B - 120, (p.x + p.par.x) / 2)); while ([...geo.postes, ...geo.bancos, ...geo.pocas].some((q) => q[1] === p.lado && Math.abs(q[0] - x) < 48)) x += 24;
        for (const q of [p, p.par]) { q.fila = []; q.alt2 = true; if (q.lado !== p.lado) cruzarEm(q, pontoDeCruzar(q)); q.fila.push({ t: 'ir', x: x + (q === p ? -13 : 13) }, { t: 'encontro' }); q.tt = S.t + 34; }
      }
      if (!p.fila.length) planejar(p);
      const e = p.fila[0]; if (!e) return;
      const v = p.v * (S.chovendo && !p.aberto && !p.guarda ? 1.12 : 1) * (p.g?.n === 'pressa' ? 1.35 : p.g?.n === 'tras' ? 0.75 : 1) * (p.mancando ? 0.8 : 1) * (p.pulo ? 1.65 : 1) * ritmo(p) * DT;
      if (e.t === 'ir') { const dx = e.x - p.x, alvoZ = p.zs[p.lado], dz = Math.max(-0.5, Math.min(0.5, alvoZ - p.z)); if (Math.abs(dx) <= v) { p.fila.shift(); andar(p, dx || 0.001, 0); } else andar(p, Math.sign(dx) * v, dz); }
      else if (e.t === 'cruz' && !p.cruza && (p.fila0 ??= S.t) > S.t - 6 && gente.some((q) => q !== p && q !== p.segue && !q.oculto && Math.abs(q.x - p.x) < 34 && (q.cruza || (q.fila[0]?.t === 'cruz' && q.fila0 < p.fila0)))) { /* wait for the strip to clear */ }
      else if (e.t === 'cruz') { p.fila0 = undefined; p.cruza = true; const z = p.zs[1 - p.lado], dz = z - p.z, vz = v * 0.72; if (Math.abs(dz) <= vz) { p.z = z; p.lado = 1 - p.lado; p.cruza = false; p.fila.shift(); } else andar(p, p.dir * v * 0.12, Math.sign(dz) * vz); }
      else if (e.t === 'parar') { p.fila.shift(); agir(p, 'parada', e.d); }
      else if (e.t === 'porta') { p.fila.shift(); p.oculto = ent(4, 7); p.some = S.t; }
      else if (e.t === 'sumir') { p.fila.shift(); p.oculto = e.d; }
      else if (e.t === 'encontro') { const q = p.par; p.dir = Math.sign(q.x - p.x) || 1; if (q.fila[0]?.t === 'encontro' && Math.abs(q.x - p.x) < 40) { for (const w of [p, q]) { w.dir = Math.sign(w.par.x - w.x); w.a = { n: 'troca', t: 0, d: 2 }; w.fila = []; reg(w, 'troca', true); } } else if (S.t > p.tt - 6) p.fila.shift(); }
      gestos(p);
    }
    function gestos(p) {
      if (!p.anda) return;
      if ((p.tras -= DT) <= 0) { if (p.h.tras) { if (!p.g) { gesto(p, 'tras', 1.2); reg(p, 'tras', true); } p.tras = ent(3.6, 5.6); } else { p.tras = 10; reg(p, 'tras', false); } }
    }
    function encontros() {
      for (let i = 0; i < gente.length; i++) for (let j = i + 1; j < gente.length; j++) {
        const a = gente[i], b = gente[j]; if (a.lado !== b.lado || a.oculto || b.oculto || a.cruza || b.cruza) continue; const dx = b.x - a.x, ad = Math.abs(dx); if (ad > 72) continue;
        for (const [p, q, d] of [[a, b, dx], [b, a, -dx]]) {
          if (ad < 60 && p.dir === Math.sign(d) && q.dir === -p.dir && p.anda && q.anda && S.t > (p.vistos.gente || 0)) { p.vistos.gente = S.t + 4.5; if (p.h.tira && !p.segue) gesto(p, 'tira', 1.3); else if (p.h.jornal) gesto(p, 'jornal', 2.2); reg(p, 'tira', !!p.h.tira && !p.segue); reg(p, 'jornal', !!p.h.jornal); }
          if (q.cao && ad < 46 && p.dir === Math.sign(d) && !p.a && !q.a && p.anda && !p.guarda && S.t > (p.vistos['c' + q.id] || 0)) { p.vistos['c' + q.id] = S.t + 9; if (p.h.afaga && !p.segue) { agir(p, 'afaga', 2.6); q.a = { n: 'parada', t: 0, d: 2.7 }; } reg(p, 'afaga', !!p.h.afaga && !p.segue); }
        }
      }
      if (G && !G.cruza) for (const p of gente) { if (p === G) continue; const s = p.lado === G.lado && !p.cruza && !p.oculto ? Math.sign(p.x - G.x) : 0; if (s && p.sg && s !== p.sg) reg(p, 'guarda', false); p.sg = s; }
    }
    S.passo = () => {
      S.t += DT; const t = S.t, chovia = S.chovendo, escuro = S.escuro; S.ev = S.ev.filter((e) => t - e.t < 1);
      S.chovendo = (caso.chuva || []).some(([a, b]) => t >= a && t < b); S.chove += ((S.chovendo ? 1 : 0) - S.chove) * 0.05;
      if (S.chovendo !== chovia) { S.mudou = t; for (const p of gente) { if (p.gc) p.gcEm = t + ent(0.3, 1.6); if (S.chovendo) reg(p, 'chapeu', !!p.h.chapeu); if (p.h.chapeu) p.chEm = t + ent(0.2, 1.4); } }
      for (const p of gente) if (p.chEm && t > p.chEm && !p.a && !p.cruza && !p.oculto) { p.chEm = 0; p.a = { n: 'chapeu', t: 0, d: 1.7, de: p.chapeu, para: p.chapeu2 }; [p.chapeu, p.chapeu2] = [p.chapeu2, p.chapeu]; }
      S.escuro = (caso.apagoes || []).some(([a, b]) => t >= a && t < b);
      if (S.escuro && !escuro) { S.ev.push({ n: 'apagou', t }); for (const p of gente) if (!p.h.escuro && !p.segue && !p.guarda) { p.a = { n: p.h.fosforo ? 'fosforo' : 'escuro', t: 0, d: 99 }; } }
      if (!S.escuro && escuro) S.ev.push({ n: 'acendeu', t });
      if (S.escuro) { if (!S.regE && (S.regE = 1)) for (const p of gente) { reg(p, 'escuro', !!p.h.escuro && !p.a); reg(p, 'fosforo', p.a?.n === 'fosforo'); } } else S.regE = 0;
      for (const s of caso.sinos || []) if (t >= s && t - DT < s) { S.sinoEm = t; S.ev.push({ n: 'sino', t }); for (const p of gente) { const pode = p.h.relogio && !p.cruza && !p.segue && !p.oculto; if (pode && p.a?.n !== 'troca') agir(p, 'relogio', 2.6); if (!p.oculto) reg(p, 'relogio', !!pode); } }
      for (const p of gente) {
        mover(p); if (p.lider2) (p.hist ||= []).push([p.x, p.z, p.lado, p.cruza]);
        if (p.h.finge) p.mancando = !!G && G.lado === p.lado && !p.cruza && !G.cruza && Math.abs(G.x - p.x) < 190;
        if ((p.cont -= DT) <= 0) {
          p.cont = 2.5; const firme = t - S.mudou > 3.5; reg(p, 'bengala', !!p.h.bengala); reg(p, 'segue', !!p.segue); if (p.anda) reg(p, 'manca', p.mancando && !p.h.finge);
          if (S.chovendo && firme) { reg(p, 'seco', p.gc && !p.aberto); reg(p, 'abre', p.gc && p.aberto); } if (firme && t > 4) reg(p, 'avesso', p.gc && p.aberto !== S.chovendo);
          if (G && p !== G && p.anda) { const pt = G.lado === p.lado && Math.abs(G.x - p.x) < 175; if (pt) reg(p, 'finge', p.mancando && !!p.h.finge); else if (p.mancando && !p.h.finge) reg(p, 'finge', false); }
        }
      }
      if (!S.regT && t > 45) { S.regT = 1; for (const p of gente) if (!p.h.troca) reg(p, 'troca', false); }
      encontros();
      if (!caso.semCarros) {
        if (t > (S.proxCarro ?? (S.proxCarro = ent(2, 8)))) { const d = r() < 0.5 ? 1 : -1; S.carros.push({ x: d > 0 ? -260 : W + 260, z: d > 0 ? 122 : 84, d, v: 0, m: ent(190, 240), tipo: Math.floor(r() * 3) }); S.proxCarro = t + ent(9, 17); }
        for (const c of S.carros) { c.ax = c.x; const freia = S.escuro || gente.some((p) => p.cruza && p.z > c.z - 34 && p.z < c.z + 34 && (p.x - c.x) * c.d > 0 && (p.x - c.x) * c.d < 250) || gente.some((p) => p.cruza && geo.faixas.some((f) => Math.abs(p.x - f) < 70 && (f - c.x) * c.d > 90 && (f - c.x) * c.d < 260)) || S.carros.some((o) => o !== c && o.d === c.d && (o.x - c.x) * c.d > 0 && (o.x - c.x) * c.d < 270); c.v += ((freia ? 0 : c.m) - c.v) * (freia ? 0.12 : 0.04); c.x += c.d * c.v * DT; }
        S.carros = S.carros.filter((c) => c.x > -300 && c.x < W + 300);
      }
    };
    return S;
  }

  // ---- the witness
  const conta = (p, h, ate, de = 0) => { let s = 0, n = 0; for (const [t, k, ok] of p.log) if (k === h && t <= ate && t >= de) ok ? s++ : n++; return [s, n]; };
  /** 1 = seen keeping the clue, -1 = seen breaking it, 0 = not enough to say. de = only what happened after this second */
  function julga(p, { h, nao }, ate, de = 0) {
    const q = HABITOS[h], [s, n] = conta(p, h, ate, de);
    if (!nao) return n >= q.nao ? -1 : s >= q.min && !n ? 1 : 0;
    return s >= Math.min(2, q.min) ? -1 : n >= Math.max(2, q.nao) && !s ? 1 : 0;
  }
  /** Scraps come one at a time. This is the latest second each one can arrive; the player can bring it forward. */
  const PRAZO = [0, 13, 24, 34];
  /** Fair = the target shows every clue in the first 3/4 of the night, everybody else visibly breaks one before the end, and both can still be seen after the scrap has arrived.
   *  isca = somebody else also fits the first scrap; logo = the target shows it early. */
  function provar(caso, semente) {
    const S = criar(caso, semente); while (S.t < caso.dur) S.passo();
    const alvo = S.gente[S.alvo], cedo = caso.dur * 0.76, tarde = caso.dur * 0.92, c0 = S.pistas[0];
    const culpado = S.pistas.map((c, i) => { const [s, n] = conta(alvo, c.h, tarde, PRAZO[i]); return julga(alvo, c, cedo) === 1 && julga(alvo, c, caso.dur) === 1 && (c.nao ? n >= 2 : s >= Math.min(2, HABITOS[c.h].min)); });
    const duvidas = S.gente.filter((p) => p !== alvo && !S.pistas.some((c, i) => julga(p, c, tarde, PRAZO[i]) === -1)).map((p) => p.id);
    const ritmo = (!caso.isca || S.gente.some((p) => p !== alvo && !!p.h[c0.h] !== c0.nao && !p.guarda)) && (!caso.logo || alvo.log.some(([t, h, ok]) => h === c0.h && ok && t > 3 && t < caso.logo));
    return { ok: culpado.every(Boolean) && !duvidas.length && ritmo, culpado, duvidas, ritmo, S };
  }
  function achar(caso, inicio, max = 60) { for (let i = 0; i < max; i++) { const v = provar(caso, inicio + i * 101); if (v.ok) return { semente: inicio + i * 101, v }; } return null; }
  /** When to look: one good sighting per clue, for the "what you missed" reel. */
  function flagrantes(S) {
    const p = S.gente[S.alvo], usados = [];
    return S.pistas.map((c) => { const v = p.log.filter(([t, h, ok]) => h === c.h && ok === !c.nao && t > 4 && t < S.dur - 4); const e = v.find((x) => !usados.some((u) => Math.abs(u - x[0]) < 5)) || v[0]; const t = e ? e[0] : 10; usados.push(t); return { t, pista: c }; });
  }

  // ---- case of the day
  const DO_DIA = ['poste', 'faixa', 'poca', 'guarda', 'relogio', 'tras', 'banco', 'tira', 'afaga', 'espelho', 'jornal', 'seco', 'chapeu', 'escuro', 'bengala', 'finge', 'mala'];
  const NEGAVEL = ['poste', 'banco', 'tras', 'tira', 'poca', 'relogio'];
  function casoDoDia(dia) {
    const r = sorte(dia * 31 + 7), um = (v) => v[Math.floor(r() * v.length)];
    for (let tenta = 0; tenta < 40; tenta++) {
      const hs = []; while (hs.length < 3) { const h = um(DO_DIA); if (!hs.includes(h) && combina([...hs, h])) hs.push(h); }
      const tem = (k) => hs.some((h) => HABITOS[h][k]); if (['chuva', 'apagao', 'guarda', 'caes', 'sino'].filter(tem).length > 2) continue;
      const nega = r() < 0.5 ? hs.findIndex((h, i) => i && NEGAVEL.includes(h)) : -1;
      const caso = { id: 'dia', cena: um(Object.keys(GEO)), n: 18 + Math.floor(r() * 7), dur: 160, pistas: hs.map((h, i) => [h, i === nega ? 1 : 0]), guarda: tem('guarda') || r() < 0.4, caes: tem('caes') ? 5 : 1 + Math.floor(r() * 2), chuva: tem('chuva') ? [[14, 42], [68, 100], [126, 146]] : r() < 0.4 ? [[50, 90]] : null, sinos: tem('sino') ? [12, 38, 64, 90, 116, 142] : null, apagoes: tem('apagao') ? [[20, 28], [58, 66], [96, 104]] : null };
      const a = achar(caso, dia + tenta * 7, 5); if (a) return { caso, semente: a.semente };
    }
    return null;
  }
  const api = { W, DT, GEO, HABITOS, PRAZO, DO_DIA, NEGAVEL, criar, provar, achar, julga, conta, flagrantes, casoDoDia, combina, sorte };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Regras = api;
})(typeof window !== 'undefined' ? window : globalThis);
