// Flip Feud rules. No DOM: runs in the page and in Node (testes/). Every action mutates the state and
// returns the list of events the screen animates, in order.
(function (raiz) {
  'use strict';
  // poder: what the pair does besides hitting; n = how much of it
  const CRIATURAS = {
    boxe: { poder: 'golpe', dano: 5 }, martelo: { poder: 'golpe', dano: 6 }, bumbo: { poder: 'golpe', dano: 4 }, carneiro: { poder: 'golpe', dano: 5 },
    tenda: { poder: 'escudo', dano: 2, n: 3 }, pipoca: { poder: 'escudo', dano: 3, n: 2 }, tatu: { poder: 'escudo', dano: 1, n: 5 },
    maca: { poder: 'cura', dano: 1, n: 4 }, bule: { poder: 'cura', dano: 2, n: 3 },
    polvo: { poder: 'quatro', dano: 2 }, macaco: { poder: 'quatro', dano: 3 },
    olho: { poder: 'espiar', dano: 2 }, coruja: { poder: 'espiar', dano: 3 },
    tufao: { poder: 'misturar', dano: 3, n: 4 }, piao: { poder: 'misturar', dano: 4, n: 4 },
    guaxinim: { poder: 'roubar', dano: 1 }, pega: { poder: 'roubar', dano: 2 },
    sorvete: { poder: 'gelo', dano: 3 }, ourico: { poder: 'gelo', dano: 2 },
    bomba: { poder: 'bomba', dano: 1, n: 4 }, rojao: { poder: 'bomba', dano: 2, n: 3 }, baiacu: { poder: 'bomba', dano: 3, n: 2 },
    sapo: { poder: 'dobro', dano: 1 }, elefante: { poder: 'dobro', dano: 2 },
  };
  // the four suits are the four families of monsters
  const NAIPE = { golpe: 'paus', dobro: 'paus', escudo: 'copas', cura: 'copas', bomba: 'espadas', gelo: 'espadas', misturar: 'espadas', espiar: 'ouros', quatro: 'ouros', roubar: 'ouros' };
  // only a few pairs on the table have their power on (cfg.ligados; missing = all, as in fights saved before version 6).
  // the others are common cards: they just hit, a bit harder than the same monster with its power
  const comum = (e, id) => { const v = e?.cfg?.ligados; return CRIATURAS[id].poder === 'golpe' || (!!v && !v.includes(id)); };
  const semPoder = (id) => { const c = CRIATURAS[id]; return { poder: 'golpe', dano: c.poder === 'golpe' ? c.dano : Math.max(3, Math.min(5, c.dano + 2)) }; };
  const cartaDe = (e, id) => (comum(e, id) ? semPoder(id) : CRIATURAS[id]);
  const naipeDe = (id) => NAIPE[CRIATURAS[id].poder];
  // what a player carries. tipo A: charges with pairs (1 each, 3 when the pair is of its suit) and is fired by hand; tipo P: always on
  const PODERES = {
    bis: { tipo: 'A', naipe: 'paus', custo: 6 }, lanterna: { tipo: 'A', naipe: 'ouros', custo: 6, n: 3 }, espelho: { tipo: 'A', naipe: 'copas', custo: 6 },
    rede: { tipo: 'A', naipe: 'copas', custo: 6 }, cadeado: { tipo: 'A', naipe: 'espadas', custo: 6, n: 3, mais: 3 }, varinha: { tipo: 'A', naipe: 'ouros', custo: 7 },
    luneta: { tipo: 'P', naipe: 'ouros', n: 2 }, banana: { tipo: 'P', naipe: 'espadas', n: 2 }, embalo: { tipo: 'P', naipe: 'paus', n: 2 },
    pimenta: { tipo: 'P', naipe: 'paus', n: 2 }, armadura: { tipo: 'P', naipe: 'copas', n: 2 }, polvora: { tipo: 'P', naipe: 'espadas', n: 3 },
  };
  const CHEIO = 3, DANO_FALSO = 5, MORDIDA = 2, BOMBA_FOGOS = 2;
  // the ringmaster goes through these, one every few turns
  const REGRAS_DO_MESTRE = ['troca', 'nevoa', 'carrossel', 'frio', 'sombra', 'ponta'];

  function embaralhar(v, r) { const a = [...v]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const lado0 = (ids = []) => ({ ativos: ids.filter((p) => PODERES[p].tipo === 'A').map((id) => ({ id, carga: 0 })), passivos: ids.filter((p) => PODERES[p].tipo === 'P'), espelho: false, rede: false, embalo: false, fogo: 0, cascas: 0 });
  /** cfg: {cols, lins, vazios:[pos], criaturas:[ids], ligados:[ids with their power on], vidas:[a,b], regra, equipes:[[ids],[ids]], primeiro} */
  function nova(cfg, rnd = Math.random) {
    const e = {
      cfg, rnd, cols: cfg.cols || 4, lins: cfg.lins || 5, regra: cfg.regra || null, grupo: cfg.regra === 'trio' ? 3 : 2,
      lados: [0, 1].map((i) => ({ vida: cfg.vidas?.[i] ?? 20, max: cfg.vidas?.[i] ?? 20, escudo: 0, dobro: false, quatro: false, pares: 0, ultimo: null, equipe: cfg.equipes?.[i] || [], ...lado0(cfg.poderes?.[i]) })),
      vez: cfg.primeiro ?? 0, trocas: 0, cartas: [], abertas: [], viradas: 0, acertou: false, alvo: null, nevoa: null, fim: null, mao: 0, seq: 0,
    };
    if (cfg.regra === 'mestre') { e.mestre = true; e.regra = REGRAS_DO_MESTRE[0]; }
    dar(e); if (e.regra === 'nevoa') moverNevoa(e);
    return e;
  }
  const limite = (e) => (e.tentativa4 ? 4 : e.grupo);
  function dar(e) {
    const total = e.cols * e.lins, vazios = new Set(e.cfg.vazios || []), casas = []; for (let i = 0; i < total; i++) if (!vazios.has(i)) casas.push(i);
    const monte = [], bichos = e.cfg.criaturas.slice(0, casas.length / e.grupo);
    if (e.regra === 'bigode') { // the last pair leaves; two impostors with a fake moustache come in
      bichos.pop(); const alvos = embaralhar(bichos, e.rnd).slice(0, 2);
      for (const id of alvos) monte.push({ id, chave: 'falso', falso: true });
    }
    for (const id of bichos) for (let k = 0; k < e.grupo; k++) monte.push({ id, chave: id });
    const m = embaralhar(monte, e.rnd); e.mao++;
    e.cartas = casas.map((pos, i) => ({ n: e.mao * 100 + i, pos, ...m[i], estado: 'baixo', bomba: 0, gelo: null }));
    e.abertas = []; e.viradas = 0; e.acertou = false;
    const evs = [];
    if (e.regra === 'fogos') { const b = embaralhar(e.cartas, e.rnd).slice(0, 3); b.forEach((c) => { c.bomba = BOMBA_FOGOS; }); evs.push({ t: 'fogos', pos: b.map((c) => c.pos) }); }
    return evs;
  }
  const em = (e, pos) => e.cartas.find((c) => c.pos === pos && c.estado !== 'fora');
  const linhaDe = (e, pos) => Math.floor(pos / e.cols);
  const fechadas = (e) => e.cartas.filter((c) => c.estado === 'baixo');
  const presa = (e, c) => c.gelo === e.vez || (c.cadeado != null && c.cadeado !== e.vez) || (e.nevoa != null && linhaDe(e, c.pos) === e.nevoa);
  function podeVirar(e, pos) { if (e.fim != null || e.alvo) return false; const c = em(e, pos); return !!c && c.estado === 'baixo' && !presa(e, c); }
  const viraveis = (e) => fechadas(e).filter((c) => !presa(e, c));
  /** never leave a player without a legal turn */
  function destravar(e, evs) {
    // padlocks on both halves of every pair would leave nobody able to score: they all open
    if (!e.viradas && e.cartas.some((c) => c.cadeado != null)) { const presas = new Set(fechadas(e).filter((c) => c.cadeado != null && c.cadeado !== e.vez).map((c) => c.chave)); if (fechadas(e).every((c) => presas.has(c.chave))) { e.cartas.forEach((c) => { c.cadeado = null; }); evs.push({ t: 'destranca' }); } }
    if (viraveis(e).length >= Math.max(1, e.grupo - e.viradas) || !fechadas(e).length) return;
    let mudou = false; for (const c of e.cartas) if (c.gelo != null) { c.gelo = null; mudou = true; }
    if (mudou) evs.push({ t: 'degelo' });
    if (viraveis(e).length < Math.max(1, e.grupo - e.viradas)) { let abriu = false; for (const c of e.cartas) if (c.cadeado != null) { c.cadeado = null; abriu = true; } if (abriu) evs.push({ t: 'destranca' }); }
    if (viraveis(e).length < Math.max(1, e.grupo - e.viradas) && e.nevoa != null) { e.nevoa = null; evs.push({ t: 'nevoa', linha: null }); }
  }
  function ferir(e, lado, dano, evs, causa) {
    const L = e.lados[lado], bloq = Math.min(L.escudo, dano); L.escudo -= bloq; const real = Math.min(L.vida, dano - bloq); L.vida -= real;
    evs.push({ t: 'dano', lado, dano: dano - bloq, bloq, vida: L.vida, escudo: L.escudo, causa });
    if (L.vida <= 0 && e.fim == null) { e.fim = 1 - lado; e.alvo = null; evs.push({ t: 'fim', venceu: e.fim }); }
  }
  /** a monster hits: a raised mirror sends it back to whoever threw it */
  function golpear(e, eu, dano, evs, causa) {
    const R = e.lados[1 - eu]; if (!R.espelho) return ferir(e, 1 - eu, dano, evs, causa);
    R.espelho = false; const i = evs.length; ferir(e, eu, dano, evs, causa); evs[i].reflexo = true;
  }
  const tem = (L, p) => L.passivos.includes(p);
  /** what the pair does for the powers its owner carries */
  function render(e, eu, naipe, evs) {
    const L = e.lados[eu], R = e.lados[1 - eu], liga = (id) => tem(L, id) && PODERES[id].naipe === naipe && evs.push({ t: 'passiva', lado: eu, id });
    let mudou = false; for (const a of L.ativos) { const P = PODERES[a.id], n = Math.min(P.custo, a.carga + (P.naipe === naipe ? CHEIO : 1)); mudou ||= n !== a.carga; a.carga = n; }
    if (mudou) evs.push({ t: 'carga', lado: eu, naipe, cargas: L.ativos.map((a) => a.carga) });
    if (liga('embalo')) L.embalo = true;
    if (liga('pimenta')) { R.fogo = Math.min(6, R.fogo + PODERES.pimenta.n); evs.push({ t: 'fogo', lado: 1 - eu, n: R.fogo }); }
    if (liga('banana')) { R.cascas = Math.min(3, R.cascas + 1); evs.push({ t: 'casca', lado: 1 - eu, n: R.cascas }); }
    if (liga('armadura')) { const n = PODERES.armadura.n; L.escudo = Math.min(9, L.escudo + n); evs.push({ t: 'escudo', lado: eu, n, total: L.escudo }); }
    if (liga('polvora')) { const c = embaralhar(fechadas(e).filter((x) => !x.bomba), e.rnd)[0]; if (c) { c.bomba = PODERES.polvora.n; c.dono = eu; evs.push({ t: 'armou', pos: c.pos, lado: eu, dono: eu }); } }
    if (liga('luneta')) relance(e, eu, embaralhar(fechadas(e), e.rnd).slice(0, PODERES.luneta.n), evs);
  }
  /** cards only one side gets to see */
  const relance = (e, lado, cs, evs) => { if (cs.length) evs.push({ t: 'relance', lado, cartas: cs.map((x) => ({ pos: x.pos, id: x.id, chave: x.chave, falso: !!x.falso })) }); };

  // ---- powers fired by hand
  const parceira = (e) => { for (const a of [...e.abertas].reverse()) { const c = e.cartas.find((x) => x.estado === 'baixo' && x.chave === a.chave); if (c) return c; } };
  /** null when power k of whoever plays can be fired now; otherwise what is missing */
  function falta(e, k) {
    const L = e.lados[e.vez], a = L.ativos[k]; if (!a || e.fim != null || e.alvo) return 'espera'; if (a.carga < PODERES[a.id].custo) return 'carga';
    if (a.id === 'bis' && !L.ultimo) return 'ultimo'; if (a.id === 'varinha' && !parceira(e)) return 'aberta';
    if ((a.id === 'espelho' && L.espelho) || (a.id === 'rede' && L.rede)) return 'ativo';
    if ((a.id === 'cadeado' && fechadas(e).filter((c) => c.cadeado == null).length < 5) || (a.id === 'lanterna' && !fechadas(e).length)) return 'poucas'; return null;
  }
  function usar(e, k) {
    if (falta(e, k)) return [];
    const eu = e.vez, L = e.lados[eu], a = L.ativos[k], P = PODERES[a.id], evs = [{ t: 'usou', lado: eu, id: a.id, k }]; a.carga = 0; e.seq++;
    if (a.id === 'bis') { const id = L.ultimo, d = cartaDe(e, id).dano + (L.equipe.includes(id) ? 1 : 0); evs.push({ t: 'bis', lado: eu, id, dano: d }); golpear(e, eu, d, evs, 'bis'); }
    if (a.id === 'espelho') { L.espelho = true; evs.push({ t: 'espelho', lado: eu }); }
    if (a.id === 'rede') { L.rede = true; evs.push({ t: 'rede', lado: eu }); }
    if (a.id === 'varinha') { const c = parceira(e); return [...evs, ...virar(e, c.pos, true)]; }
    if (a.id === 'lanterna' || a.id === 'cadeado') { e.alvo = { tipo: a.id, falta: Math.min(P.n, fechadas(e).length), marcadas: [] }; evs.push({ t: 'alvo', lado: eu, tipo: a.id }); }
    return evs;
  }
  function virar(e, pos, magica = false) {
    if (magica ? e.fim != null || e.alvo : !podeVirar(e, pos)) return [];
    const evs = [], c = em(e, pos), eu = e.vez; c.estado = 'cima'; e.abertas.push(c); e.viradas++; e.seq++;
    evs.push({ t: 'vira', pos, id: c.id, falso: !!c.falso, chave: c.chave, ...(magica && { magica }) }); if (c.cadeado !== eu) c.cadeado = null; // the owner's padlock stays until the pair is found
    if (c.bomba && (c.dono == null || c.dono !== eu)) { const d = c.bomba; c.bomba = 0; evs.push({ t: 'bum', pos }); ferir(e, eu, d, evs, 'bomba'); if (e.fim != null) return evs; }
    const iguais = e.abertas.filter((x) => x.chave === c.chave);
    if (iguais.length === e.grupo) {
      iguais.forEach((x) => { x.estado = 'fora'; x.gelo = null; }); e.abertas = e.abertas.filter((x) => x.estado !== 'fora'); e.acertou = true; const tranca = iguais.some((x) => x.cadeado === eu); iguais.forEach((x) => { x.cadeado = null; });
      const L = e.lados[eu], casa = !c.falso && L.equipe.includes(c.id); L.pares++;
      const cr = c.falso ? { poder: 'golpe', dano: DANO_FALSO } : cartaDe(e, c.id);
      let dano = cr.dano + (casa ? 1 : 0) + (e.grupo === 3 ? 2 : 0) + (L.embalo ? PODERES.embalo.n : 0) + (tranca ? PODERES.cadeado.mais : 0); const embalou = L.embalo; L.embalo = false; const dobrou = L.dobro; if (dobrou) { dano *= 2; L.dobro = false; }
      evs.push({ t: 'par', pos: iguais.map((x) => x.pos), id: c.id, falso: !!c.falso, lado: eu, casa, dobrou, embalou, tranca, dano });
      golpear(e, eu, dano, evs, 'par'); if (e.fim != null) return evs;
      render(e, eu, c.falso ? null : naipeDe(c.id), evs);
      poder(e, cr, evs); L.ultimo = c.falso ? null : c.id;
    } else if (e.grupo === 2) { // a real one next to its impostor bites
      const outro = e.abertas.find((x) => x !== c && x.id === c.id && x.falso !== c.falso);
      if (outro) { evs.push({ t: 'mordida', pos: [outro.pos, c.pos] }); ferir(e, eu, MORDIDA, evs, 'mordida'); if (e.fim != null) return evs; }
    }
    if (!e.alvo) seguir(e, evs);
    return evs;
  }
  function poder(e, cr, evs) {
    const eu = e.vez, L = e.lados[eu], R = e.lados[1 - eu];
    switch (cr.poder) {
      case 'escudo': L.escudo = Math.min(9, L.escudo + cr.n); evs.push({ t: 'escudo', lado: eu, n: cr.n, total: L.escudo }); break;
      case 'cura': { const n = Math.min(cr.n, L.max - L.vida); L.vida += n; evs.push({ t: 'cura', lado: eu, n, vida: L.vida }); break; }
      case 'quatro': if (e.grupo === 2) { L.quatro = true; evs.push({ t: 'quatro', lado: eu }); } break;
      case 'dobro': L.dobro = true; evs.push({ t: 'dobro', lado: eu }); break;
      case 'misturar': {
        const v = embaralhar(fechadas(e), e.rnd).slice(0, cr.n); if (v.length < 2) break;
        const de = v.map((c) => c.pos), para = de.map((_, i) => de[(i + 1) % de.length]); v.forEach((c, i) => { c.pos = para[i]; });
        evs.push({ t: 'mover', modo: 'misturar', mapa: de.map((d, i) => [d, para[i]]) }); break;
      }
      case 'roubar': {
        if (!R.ultimo) { evs.push({ t: 'nadaRoubar', lado: eu }); break; }
        const id = R.ultimo; R.ultimo = null; R.pares--; L.pares++; const d = cartaDe(e, id).dano; evs.push({ t: 'roubo', lado: eu, id, dano: d }); golpear(e, eu, d, evs, 'roubo'); break;
      }
      case 'espiar': if (fechadas(e).length >= 2) e.alvo = { tipo: 'espiar' }; break;
      case 'gelo': if (fechadas(e).length >= 4) e.alvo = { tipo: 'gelo' }; break;
      case 'bomba': if (fechadas(e).some((c) => !c.bomba)) e.alvo = { tipo: 'bomba', n: cr.n }; break;
    }
    if (e.alvo) evs.push({ t: 'alvo', lado: eu, tipo: e.alvo.tipo });
  }
  function podeEscolher(e, pos) { if (!e.alvo || e.fim != null) return false; const c = em(e, pos); return !!c && c.estado === 'baixo' && !(e.alvo.tipo === 'bomba' && c.bomba) && !(e.alvo.tipo === 'cadeado' && c.cadeado != null) && !e.alvo.marcadas?.includes(pos); }
  function escolher(e, pos) {
    if (!podeEscolher(e, pos)) return [];
    const evs = [], c = em(e, pos), a = e.alvo; e.seq++;
    if (a.marcadas) { // lantern and padlock take several cards, then the turn goes on as it was
      a.marcadas.push(pos); if (--a.falta > 0) return [{ t: 'marcou', pos }];
      e.alvo = null; const cs = a.marcadas.map((p) => em(e, p));
      if (a.tipo === 'lanterna') relance(e, e.vez, cs, evs); else { cs.forEach((x) => { x.cadeado = e.vez; }); evs.push({ t: 'trancou', pos: a.marcadas, lado: e.vez }); }
      return evs;
    }
    e.alvo = null;
    if (a.tipo === 'espiar') evs.push({ t: 'espiada', lado: e.vez, cartas: fechadas(e).filter((x) => linhaDe(e, x.pos) === linhaDe(e, pos)).map((x) => ({ pos: x.pos, id: x.id, chave: x.chave, falso: !!x.falso })) });
    if (a.tipo === 'gelo') { c.gelo = 1 - e.vez; evs.push({ t: 'gelou', pos: [pos], lado: 1 - e.vez }); }
    if (a.tipo === 'bomba') { c.bomba = a.n; c.dono = null; evs.push({ t: 'armou', pos, lado: e.vez }); }
    seguir(e, evs); return evs;
  }
  /** after a flip or a choice: keep flipping, start another try, deal again, or pass the turn */
  function seguir(e, evs) {
    if (e.fim != null) return;
    const acabou = !fechadas(e).length;
    if (e.viradas < limite(e) && !acabou) { if (e.viradas) destravar(e, evs); if (viraveis(e).length) return; }
    if (acabou && !e.abertas.length) { // table swept: new cards, and the other side starts
      fecharTentativa(e); evs.push({ t: 'mesa', extra: dar(e) }); passar(e, evs); return;
    }
    const restos = e.abertas.map((c) => c.pos); e.abertas.forEach((c) => { c.estado = 'baixo'; }); const errou = !e.acertou, ult = [...e.abertas]; e.abertas = [];
    if (restos.length) evs.push({ t: 'fecha', pos: restos, errou });
    fecharTentativa(e);
    if (errou && escorregou(e, evs)) return;
    if (!errou) { comecar(e, evs); evs.push({ t: 'denovo', lado: e.vez, limite: limite(e) }); return; }
    if (e.regra === 'troca' && ult.length > 1) { const de = ult.map((c) => c.pos); ult.forEach((c, i) => { c.pos = de[(i + 1) % de.length]; }); evs.push({ t: 'mover', modo: 'troca', mapa: de.map((d, i) => [d, de[(i + 1) % de.length]]) }); }
    if (naRede(e, evs)) return;
    const congelar = e.regra === 'frio' ? ult.slice(-1) : []; passar(e, evs, congelar);
  }
  function escorregou(e, evs) { const L = e.lados[e.vez]; if (!L.cascas) return false; L.cascas--; evs.push({ t: 'escorrega', lado: e.vez }); ferir(e, e.vez, PODERES.banana.n, evs, 'casca'); return e.fim != null; }
  function naRede(e, evs) { const L = e.lados[e.vez]; if (!L.rede) return false; L.rede = false; evs.push({ t: 'salvou', lado: e.vez }); comecar(e, evs); evs.push({ t: 'denovo', lado: e.vez, limite: limite(e) }); return true; }
  function fecharTentativa(e) { e.viradas = 0; e.acertou = false; e.tentativa4 = false; }
  function comecar(e, evs) { const L = e.lados[e.vez]; if (L.quatro) { L.quatro = false; e.tentativa4 = true; } destravar(e, evs); }
  function moverNevoa(e) { const v = [...new Set(fechadas(e).map((c) => linhaDe(e, c.pos)))]; const o = v.filter((l) => l !== e.nevoa); e.nevoa = v.length < 3 ? null : o[Math.floor(e.rnd() * o.length)]; }
  function anel(e) { const p = [], C = e.cols, L = e.lins; for (let x = 0; x < C; x++) p.push(x); for (let y = 1; y < L; y++) p.push(y * C + C - 1); for (let x = C - 2; x >= 0; x--) p.push((L - 1) * C + x); for (let y = L - 2; y > 0; y--) p.push(y * C); return p; }
  function mudarPos(e, f, modo, evs) { const mapa = []; for (const c of e.cartas) if (c.estado !== 'fora') { const p = f(c.pos); if (p !== c.pos) mapa.push([c.pos, p]); c.pos = p; } if (mapa.length) evs.push({ t: 'mover', modo, mapa }); }
  function passar(e, evs, congelar = []) {
    for (const c of e.cartas) if (c.gelo === e.vez) { c.gelo = null; evs.push({ t: 'descongela', pos: c.pos }); }
    e.vez = 1 - e.vez; e.trocas++;
    const Q = e.lados[e.vez]; if (Q.fogo) { Q.fogo--; evs.push({ t: 'arde', lado: e.vez }); ferir(e, e.vez, 1, evs, 'fogo'); if (e.fim != null) return; }
    if (congelar.length) { congelar.forEach((c) => { c.gelo = e.vez; }); evs.push({ t: 'gelou', pos: congelar.map((c) => c.pos), lado: e.vez, frio: true }); }
    if (e.mestre && e.trocas % 4 === 0) {
      e.regra = REGRAS_DO_MESTRE[(e.trocas / 4) % REGRAS_DO_MESTRE.length]; if (e.nevoa != null) { e.nevoa = null; evs.push({ t: 'nevoa', linha: null }); }
      evs.push({ t: 'regra', regra: e.regra });
    }
    if (e.regra === 'nevoa') { moverNevoa(e); evs.push({ t: 'nevoa', linha: e.nevoa }); }
    if (e.regra === 'carrossel') { const a = anel(e), prox = new Map(a.map((p, i) => [p, a[(i + 1) % a.length]])); mudarPos(e, (p) => prox.get(p) ?? p, 'carrossel', evs); }
    if (e.regra === 'ponta' && (e.mestre ? e.trocas % 2 === 0 : e.trocas % 3 === 0)) { const n = e.cols * e.lins - 1; mudarPos(e, (p) => n - p, 'ponta', evs); }
    comecar(e, evs); evs.push({ t: 'vez', lado: e.vez, limite: limite(e) });
  }
  /** clock ran out: counts as a miss */
  function tempo(e) { if (e.fim != null) return []; const evs = [{ t: 'tempo', lado: e.vez }]; e.alvo = null; e.acertou = false; e.seq++; const v = e.abertas; const pos = v.map((c) => c.pos); v.forEach((c) => { c.estado = 'baixo'; }); e.abertas = []; if (pos.length) evs.push({ t: 'fecha', pos, errou: true }); fecharTentativa(e); if (!escorregou(e, evs) && !naRede(e, evs)) passar(e, evs); return evs; }

  // a fight in the middle, as plain data (for saving) and back
  const guardar = (e) => { const { rnd, abertas, ...o } = e; return { ...o, abertas: abertas.map((c) => c.n) }; };
  function reabrir(o, rnd = Math.random) { const e = JSON.parse(JSON.stringify(o)); e.rnd = rnd; e.lados = e.lados.map((l) => ({ ...l, ...Object.fromEntries(Object.entries(lado0()).filter(([k]) => !(k in l))) })); e.abertas = e.abertas.map((n) => e.cartas.find((c) => c.n === n)); return e; }

  const Regras = { comum, semPoder, cartaDe, PODERES, NAIPE, naipeDe, falta, usar, parceira, guardar, reabrir, CRIATURAS, REGRAS_DO_MESTRE, nova, virar, podeVirar, escolher, podeEscolher, tempo, limite, viraveis, fechadas, em, linhaDe, presa, embaralhar };
  if (typeof module !== 'undefined' && module.exports) module.exports = Regras; else raiz.Regras = Regras;
})(this);
