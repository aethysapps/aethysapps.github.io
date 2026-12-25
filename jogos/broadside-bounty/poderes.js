// Clássico com poderes: regras puras (sem DOM). Usa frota.js para posições e tiros; aqui moram a pólvora, os oito poderes, a habilidade de cada navio e os capitães.
// e = { n, lados: [{ mar, pol, tem: [poderes], nevoa, turnos }], fim }. mar.tiros[k] é o que o OUTRO lado sabe: 'agua' | 'acerto' | 'duvida' (caiu na névoa).
// mar.sabe[k] = 'navio' | 'vazio' (visto sem atirar) ; mar.perto[k] = true | false (o brigue ouviu casco à esquerda ou à direita dessa água, ou não). mar.rasto = casa de onde a chalupa fugiu (ela para a até 2 casas dali).
const Poderes = (() => {
  'use strict';
  const F = typeof Frota !== 'undefined' ? Frota : require('./frota.js'), k = F.k, TETO = 9;
  // livre: não gasta o tiro da vez. n1: como o poder é antes de subir de nível (passo em que sobe em SOBE)
  const LISTA = {
    luneta: { custo: 6 }, estilhaco: { custo: 6 }, salva: { custo: 6, n1: 7 }, nevoa: { custo: 4, n1: 5, livre: true }, manobra: { custo: 4, livre: true }, ricochete: { custo: 7 }, fogo: { custo: 4 }, remendo: { custo: 7, livre: true },
  };
  const ORDEM = Object.keys(LISTA);
  // navio: habilidade. paiol e vigia valem enquanto ele flutua; as outras acontecem uma vez
  const HAB = { nau: 'paiol', galeao: 'couraca', fragata: 'revide', brigue: 'vigia', chalupa: 'escapa' }, SEMPRE = { paiol: true, vigia: true };
  const TUDO = ['nau', 'galeao', 'fragata', 'brigue', 'chalupa'];
  // cada batalha traz UMA novidade: um poder, a pólvora, o dom de um navio, o capitão com poder, dois poderes. nv: jeito de jogar do capitão
  const P7 = ['fragata', 'brigue', 'chalupa'], P8 = ['galeao', 'fragata', 'chalupa'], Q8 = ['galeao', 'fragata', 'brigue', 'chalupa'], Q9 = ['nau', 'galeao', 'fragata', 'chalupa'];
  const CAMPANHA = [
    { cap: 1, nv: -1, n: 6, frota: ['fragata', 'chalupa'], novo: { t: 'poder', id: 'luneta' }, dele: [] },
    { cap: 1, nv: 0, n: 7, frota: P7, novo: { t: 'polvora' }, dele: [] },
    { cap: 1, nv: 1, n: 7, frota: P7, novo: { t: 'dom', id: 'revide' }, dele: [] },
    { cap: 1, nv: 0, n: 8, frota: P8, novo: { t: 'capitao' }, dele: ['luneta'] },
    { cap: 2, nv: 0, n: 8, frota: P8, novo: { t: 'poder', id: 'estilhaco' }, dele: ['luneta'] },
    { cap: 2, nv: 1, n: 8, frota: Q8, novo: { t: 'dois' }, dele: ['estilhaco'] },
    { cap: 2, nv: 2, n: 8, frota: Q8, novo: { t: 'dom', id: 'couraca' }, dele: ['estilhaco'] },
    { cap: 2, nv: 2, n: 8, frota: Q8, novo: { t: 'poder', id: 'salva' }, dele: ['salva'] },
    { cap: 3, nv: 2, n: 9, frota: Q9, novo: { t: 'poder', id: 'nevoa' }, dele: ['estilhaco'] },
    { cap: 3, nv: 3, n: 9, frota: TUDO, novo: { t: 'dom', id: 'vigia' }, dele: ['nevoa'] },
    { cap: 3, nv: 3, n: 9, frota: TUDO, novo: { t: 'poder', id: 'manobra' }, dele: ['nevoa'] },
    { cap: 3, nv: 3, n: 9, frota: TUDO, novo: { t: 'dom', id: 'escapa' }, dele: ['nevoa', 'manobra'] },
    { cap: 4, nv: 3, n: 10, frota: TUDO, novo: { t: 'poder', id: 'ricochete' }, dele: ['salva'] },
    { cap: 4, nv: 4, n: 10, frota: TUDO, novo: { t: 'dom', id: 'paiol' }, dele: ['ricochete'] },
    { cap: 4, nv: 4, n: 10, frota: TUDO, novo: { t: 'poder', id: 'fogo' }, dele: ['fogo'] },
    { cap: 4, nv: 4, n: 10, frota: TUDO, novo: { t: 'poder', id: 'remendo' }, dele: ['fogo', 'remendo'] },
  ];
  const DELES = { 1: ['luneta', 'estilhaco'], 2: ['salva', 'ricochete'], 3: ['nevoa', 'manobra'], 4: ['fogo', 'remendo'] };
  // passo = batalhas vencidas. Vencer a batalha SOBE[p] leva o poder ao nível 2
  const SOBE = { luneta: 2, estilhaco: 5, salva: 9, nevoa: 11, ricochete: 13 }, FIM = CAMPANHA.length;
  // quem jogou a campanha antiga (pod = vitórias nela) fica com os poderes que tinha, já no nível 2
  const ANTIGA = ['luneta', 'estilhaco', 'salva', 'ricochete', 'nevoa', 'manobra', 'remendo', 'fogo'], herdados = (pod) => (pod > 0 ? ANTIGA.slice(0, Math.min(8, pod + 1)) : []);
  /** o que já foi apresentado nas i primeiras batalhas. herda: vitórias na campanha antiga */
  function saber(i, herda = 0) {
    const v = CAMPANHA.slice(0, i).map((q) => q.novo), h = herdados(herda), de = (t) => v.filter((q) => q.t === t).map((q) => q.id), tem = (t) => herda > 0 || v.some((q) => q.t === t), p = de('poder');
    return { poderes: ORDEM.filter((q) => p.includes(q) || h.includes(q)), dons: herda > 0 ? Object.values(HAB) : de('dom'), polvora: tem('polvora'), capitao: tem('capitao'), vagas: herda > 0 || i >= FIM ? 3 : tem('dois') ? 2 : 1 };
  }
  const niveis = (passo, herda = 0) => Object.fromEntries(ORDEM.map((p) => [p, !SOBE[p] || passo >= SOBE[p] || herdados(herda).includes(p) ? 2 : 1]));
  /** a batalha i pronta para jogar: regras apresentadas até ela, contando a dela */
  function batalha(i, passo = i, herda = 0) { const q = CAMPANHA[i], s = saber(i + 1), velho = i >= 4 ? herdados(herda) : []; return { ...q, pod: i, tem: ORDEM.filter((p) => s.poderes.includes(p) || velho.includes(p)), dons: s.dons, polvora: s.polvora, vagas: Math.min(2, s.vagas), niv: niveis(passo, herda), carga: q.novo.t === 'poder' && i !== 4 ? q.novo.id : null, cargaDele: q.novo.t === 'capitao' ? 4 : 0 }; }
  const preparar = (mar, dons) => { mar.dons = dons; mar.sabe = {}; mar.perto = {}; mar.rasto = null; for (const b of mar.barcos) b.usou = false; return mar; };
  const dom = (mar, b) => (mar.dons.includes(HAB[b.tipo]) ? HAB[b.tipo] : null), lado = (mar, tem, dons, niv) => ({ mar: preparar(mar, [...dons]), pol: 0, tem: [...tem], niv: { ...niv }, nevoa: 0, turnos: 0 });
  const nvDe = (l, p) => l.niv[p] || 2, custo = (l, p) => (nvDe(l, p) < 2 && LISTA[p].n1) || LISTA[p].custo;
  /** o: { dons, niv, polvora, carga: poder que já começa cheio, cargaDele } ; sem o, o conjunto inteiro */
  function novo(m0, m1, t0, t1, o = {}) { const d = o.dons || Object.values(HAB), e = { n: m0.n, polvora: o.polvora !== false, lados: [lado(m0, t0, d, o.niv), lado(m1, t1, d, o.niv)], fim: null }; if (o.carga && t0.includes(o.carga)) e.lados[0].pol = custo(e.lados[0], o.carga) - (e.polvora ? 1 : 0); e.lados[1].pol = o.cargaDele || 0; e.lados[1].estreia = !!o.cargaDele; return e; }
  const vivo = (mar, hab) => mar.barcos.some((b) => dom(mar, b) === hab && !F.afundou(b)), intacto = (b) => !b.furos.some(Boolean);
  const volta = (n, x, y, r = 1) => { const v = []; for (let b = y - r; b <= y + r; b++) for (let a = x - r; a <= x + r; a++) if (a >= 0 && b >= 0 && a < n && b < n) v.push([a, b]); return v; };
  /** o que o brigue ouve: a própria casa e as dos dois lados */
  const cruz = (n, x, y) => [[x, y], [x - 1, y], [x + 1, y]].filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n);
  const centro = (n, v) => Math.max(1, Math.min(n - 2, v));
  /** casas que luneta e estilhaços alcançam: 3x3 em volta do toque; a luneta de nível 1, 2x2 */
  function area(n, id, nv, x, y) { if (id === 'luneta' && nv < 2) { const a = Math.max(0, Math.min(n - 2, x)), b = Math.max(0, Math.min(n - 2, y)); return [[a, b], [a + 1, b], [a, b + 1], [a + 1, b + 1]]; } return volta(n, centro(n, x), centro(n, y)); }
  const pulos = (l) => (nvDe(l, 'ricochete') < 2 ? 3 : 5);
  const noAr = (mar, x, y) => mar.barcos.find((b) => F.casas(b).some(([a, c]) => a === x && c === y));
  /** onde um navio pode ir sem desmentir o que o outro já sabe: nada de casa atirada, olhada, nem colada à água em que o brigue ouviu silêncio */
  function podeIr(mar, b, x, y, h) { return F.cabe(mar, b, x, y, h) && !F.casas(b, x, y, h).some(([a, c]) => mar.tiros[k(a, c)] || mar.sabe[k(a, c)] || cruz(mar.n, a, c).some(([p, q]) => mar.perto[k(p, q)] === false)); }
  function lugares(mar, b) { const v = []; for (const h of [true, false]) for (let y = 0; y < mar.n; y++) for (let x = 0; x < mar.n; x++) if ((x !== b.x || y !== b.y || h !== b.h) && podeIr(mar, b, x, y, h)) v.push({ x, y, h }); return v; }
  function mover(mar, b, o) { const de = { x: b.x, y: b.y, h: b.h }; for (const c of F.casas(b)) if (mar.sabe[k(...c)] === 'navio') delete mar.sabe[k(...c)]; for (const q in mar.perto) if (mar.perto[q]) delete mar.perto[q]; if (HAB[b.tipo] === 'escapa') mar.rasto = null; Object.assign(b, { x: o.x, y: o.y, h: o.h }); return de; }

  // ---------- acontecimentos: cada um leva uma foto dos dois mares, para a tela mostrar no ritmo dela
  const foto = (e) => JSON.parse(JSON.stringify(e.lados));
  function diz(e, ev, o) { ev.push({ ...o, foto: foto(e) }); return ev.at(-1); }
  /** uma bala de quem caindo em (x, y) do mar do outro */
  function cair(e, ev, quem, x, y, rnd, via) {
    const eu = e.lados[quem], ele = e.lados[1 - quem], m = ele.mar, c = k(x, y), ja = m.tiros[c]; if (e.fim || (ja && ja !== 'duvida')) return null; const b = noAr(m, x, y), i = b ? F.casas(b).findIndex(([a, d]) => a === x && d === y) : -1;
    const dado = (r, mais = {}) => diz(e, ev, { t: 'tiro', quem, x, y, r, via, ...mais });
    if (b && !b.furos[i]) {
      const hab = dom(m, b);
      if (hab === 'escapa' && !b.usou && intacto(b)) { const v = lugares(m, b).filter((o) => { const q = F.casas(b, o.x, o.y, o.h).map(([a, d]) => Math.max(Math.abs(a - x), Math.abs(d - y))); return Math.min(...q) > 0 && Math.max(...q) <= 2; }); if (v.length) { b.usou = true; const de = mover(m, b, v[Math.floor(rnd() * v.length)]); m.tiros[c] = 'agua'; delete m.sabe[c]; m.rasto = { x, y }; return dado('escapou', { tipo: b.tipo, de, para: { x: b.x, y: b.y, h: b.h }, tam: b.tam }); } }
      if (hab === 'couraca' && !b.usou) { b.usou = true; m.sabe[c] = 'navio'; return dado('couraca', { tipo: b.tipo }); }
      b.furos[i] = true; delete m.sabe[c]; const foi = F.afundou(b);
      if (ele.nevoa && !foi) { ele.nevoa--; m.tiros[c] = 'duvida'; dado('duvida', { certo: true }); }
      else { if (foi) for (const q of F.casas(b)) { m.tiros[k(...q)] = 'acerto'; delete m.sabe[k(...q)]; } else m.tiros[c] = 'acerto'; if (e.polvora) eu.pol = Math.min(TETO, eu.pol + 1); dado(foi ? 'afundou' : 'acerto', { tipo: foi ? b.tipo : undefined }); }
      if (!F.restam(m).length) { e.fim = { quem }; diz(e, ev, { t: 'fim', quem }); return ev.at(-2); }
      if (hab === 'revide' && !b.usou && !foi && via !== 'revide') { b.usou = true; const v = livres(eu.mar); if (v.length) { const [a, d] = v[Math.floor(rnd() * v.length)]; diz(e, ev, { t: 'hab', quem: 1 - quem, hab: 'revide', x, y }); cair(e, ev, 1 - quem, a, d, rnd, 'revide'); } }
      return true;
    }
    if (b) { m.tiros[c] = 'acerto'; return dado('acerto', { velho: true }); } // já estava furado, escondido pela névoa
    delete m.sabe[c]; if (ele.nevoa) { ele.nevoa--; m.tiros[c] = 'duvida'; return dado('duvida', { certo: false }); }
    m.tiros[c] = 'agua'; if (vivo(eu.mar, 'vigia')) m.perto[c] = cruz(m.n, x, y).some(([a, d]) => { const o = noAr(m, a, d); return o && !F.afundou(o); }); return dado('agua', { perto: m.perto[c] });
  }
  const livres = (mar) => { const v = []; for (let y = 0; y < mar.n; y++) for (let x = 0; x < mar.n; x++) { const q = mar.tiros[k(x, y)]; if (!q || q === 'duvida') v.push([x, y]); } return v; };
  const livre = (mar, x, y) => x >= 0 && y >= 0 && x < mar.n && y < mar.n && (!mar.tiros[k(x, y)] || mar.tiros[k(x, y)] === 'duvida');

  /** começo da vez: 1 de pólvora, e mais 1 a cada duas vezes enquanto a nau flutua */
  function comecar(e, quem) { const l = e.lados[quem], ev = []; l.turnos++; l.usado = false; if (!e.polvora) return ev; l.pol = Math.min(TETO, l.pol + 1); if (l.turnos % 2 === 0 && vivo(l.mar, 'paiol')) { l.pol = Math.min(TETO, l.pol + 1); diz(e, ev, { t: 'hab', quem, hab: 'paiol' }); } return ev; }
  /** serve para a tela e para o capitão: a ação vale agora? */
  function vale(e, quem, a) {
    const l = e.lados[quem], dele = e.lados[1 - quem].mar, meu = l.mar; if (e.fim) return false; if (a.t === 'tiro') return livre(dele, a.x, a.y); const p = LISTA[a.t]; if (!p || !l.tem.includes(a.t) || l.usado || l.pol < custo(l, a.t)) return false;
    if (a.t === 'luneta') return a.x >= 0 && a.y >= 0 && a.x < e.n && a.y < e.n; if (a.t === 'estilhaco') return area(e.n, a.t, 2, a.x, a.y).some((c) => livre(dele, ...c));
    if (a.t === 'salva') return a.alvos.length === 2 && a.alvos.every((c) => livre(dele, ...c)) && k(...a.alvos[0]) !== k(...a.alvos[1]); if (a.t === 'fogo') return livre(dele, a.x, a.y);
    if (a.t === 'ricochete') return livre(dele, a.x, a.y); if (a.t === 'nevoa') return !l.nevoa;
    if (a.t === 'remendo') return meu.barcos.some((b) => !F.afundou(b) && F.casas(b).some(([x, y], i) => b.furos[i] && x === a.x && y === a.y));
    const b = meu.barcos[a.b]; return !!b && intacto(b) && podeIr(meu, b, a.x, a.y, a.h) && (a.x !== b.x || a.y !== b.y || a.h !== b.h);
  }
  /** dá para usar este poder em algum lugar? */
  function serve(e, quem, id) { const l = e.lados[quem]; if (e.fim || l.usado || l.pol < custo(l, id)) return false; if (id === 'nevoa') return !l.nevoa; if (id === 'remendo') return l.mar.barcos.some((b) => !F.afundou(b) && !intacto(b)); if (id === 'manobra') return l.mar.barcos.some((b) => intacto(b) && lugares(l.mar, b).length); if (id === 'salva') return livres(e.lados[1 - quem].mar).length > 1; return true; }
  function jogar(e, quem, a, rnd = Math.random) {
    if (!vale(e, quem, a)) return null; const ev = [], l = e.lados[quem], m = e.lados[1 - quem].mar; if (a.t === 'tiro') { cair(e, ev, quem, a.x, a.y, rnd); return ev; }
    l.pol -= custo(l, a.t); l.usado = true; l.estreia = false; const nv = nvDe(l, a.t), alvo = ['luneta', 'estilhaco'].includes(a.t) ? area(e.n, a.t, nv, a.x, a.y) : null, [x, y] = alvo ? [0, 1].map((i) => (alvo[0][i] + alvo.at(-1)[i]) / 2) : [a.x, a.y]; diz(e, ev, { t: 'poder', quem, id: a.t, x, y });
    if (a.t === 'luneta') { const v = alvo.filter((c) => livre(m, ...c)); for (const c of v) { const b = noAr(m, ...c), i = b ? F.casas(b).findIndex(([p, q]) => p === c[0] && q === c[1]) : -1; if (b && b.furos[i]) m.tiros[k(...c)] = 'acerto'; else m.sabe[k(...c)] = b ? 'navio' : 'vazio'; } diz(e, ev, { t: 'viu', quem, x, y, casas: alvo }); }
    if (a.t === 'estilhaco') { const v = alvo.filter((c) => livre(m, ...c)); for (let i = 0; i < (nv < 2 ? 2 : 3) && v.length; i++) cair(e, ev, quem, ...v.splice(Math.floor(rnd() * v.length), 1)[0], rnd, 'estilhaco'); }
    if (a.t === 'salva') for (const c of a.alvos) cair(e, ev, quem, ...c, rnd, 'salva');
    if (a.t === 'ricochete') for (let i = x, q = 0; i < e.n && q < pulos(l) && !e.fim; i++) { if (!livre(m, i, y)) continue; q++; const n = ev.length; cair(e, ev, quem, i, y, rnd, 'ricochete'); const r = ev[n]?.r; if (r && r !== 'agua' && r !== 'escapou' && !(r === 'duvida' && !ev[n].certo)) break; }
    if (a.t === 'fogo') { const b = noAr(m, x, y), n = ev.length; cair(e, ev, quem, x, y, rnd, 'fogo'); const r = ev[n]; if (r?.r === 'acerto' && !e.fim && b && !F.afundou(b)) { const cs = F.casas(b), i = cs.findIndex(([p, q]) => p === x && q === y), v = [i - 1, i + 1].filter((j) => j >= 0 && j < b.tam && !b.furos[j]); if (v.length) cair(e, ev, quem, ...cs[v[Math.floor(rnd() * v.length)]], rnd, 'chama'); } }
    if (a.t === 'nevoa') { l.nevoa = 1; diz(e, ev, { t: 'neblina', quem }); }
    if (a.t === 'remendo') { const b = noAr(l.mar, x, y), i = F.casas(b).findIndex(([p, q]) => p === x && q === y), c = k(x, y), sabia = l.mar.tiros[c] === 'acerto'; b.furos[i] = false; delete l.mar.tiros[c]; if (sabia) l.mar.sabe[c] = 'navio'; diz(e, ev, { t: 'remendou', quem, x, y }); }
    if (a.t === 'manobra') { const b = l.mar.barcos[a.b], de = mover(l.mar, b, a); diz(e, ev, { t: 'moveu', quem, tipo: b.tipo, tam: b.tam, de, para: { x: b.x, y: b.y, h: b.h } }); }
    return ev;
  }

  // ---------- capitães. Só recebem vista(): do mar do outro, o que qualquer um veria; do próprio, tudo.
  function vista(e, quem) { const eu = e.lados[quem], m = e.lados[1 - quem].mar, fundo = m.barcos.filter(F.afundou); return { n: e.n, dele: { tiros: { ...m.tiros }, sabe: { ...m.sabe }, perto: { ...m.perto }, fundo: fundo.flatMap((b) => F.casas(b).map((c) => k(...c))), rasto: m.barcos.some((b) => HAB[b.tipo] === 'escapa' && !F.afundou(b)) ? m.rasto : null, restam: F.restam(m).map((b) => b.tam).sort((a, b) => b - a), nevoa: e.lados[1 - quem].nevoa }, meu: JSON.parse(JSON.stringify(eu)) }; }
  function mapa(v) { // quanto cada casa promete, dado o que se sabe
    const d = v.dele, m = {}, fundo = new Set(d.fundo), fer = new Set([...Object.keys(d.tiros).filter((c) => d.tiros[c] === 'acerto' && !fundo.has(c)), ...Object.keys(d.sabe).filter((c) => d.sabe[c] === 'navio')]), mudo = new Set(), ouvi = Object.keys(d.perto).filter((c) => d.perto[c]);
    for (const c in d.perto) if (d.perto[c] === false) for (const q of cruz(v.n, ...c.split(',').map(Number))) mudo.add(k(...q));
    const quente = {}; if (d.rasto && d.restam.includes(2)) for (const q of volta(v.n, d.rasto.x, d.rasto.y, 2)) quente[k(...q)] = 3; for (const c of ouvi) for (const q of cruz(v.n, ...c.split(',').map(Number))) quente[k(...q)] = (quente[k(...q)] || 0) + 1;
    for (const tam of d.restam) for (const h of [true, false]) for (let y = 0; y < v.n; y++) for (let x = 0; x < v.n; x++) { if ((h ? x : y) + tam > v.n) continue; let q = 0, ok = true, w = 1; const c = []; for (let i = 0; i < tam; i++) { const o = h ? k(x + i, y) : k(x, y + i); if (d.tiros[o] === 'agua' || fundo.has(o) || d.sabe[o] === 'vazio' || (mudo.has(o) && !fer.has(o))) { ok = false; break; } if (fer.has(o)) q++; if (quente[o]) w += 0.5; if (d.tiros[o] !== 'acerto') c.push(o); } if (!ok || (fer.size && !q)) continue; for (const o of c) m[o] = (m[o] || 0) + w * (q ? 20 ** q : 1) * (d.tiros[o] === 'duvida' ? 0.45 : 1); }
    for (const c in d.sabe) if (d.sabe[c] === 'navio') m[c] = 1e12; return { m, ferido: fer.size > 0 };
  }
  function melhor(v, nivel, rnd) { // lista de casas, da melhor para a pior, com o jeito de cada nível
    const { m, ferido } = mapa(v), o = []; for (let y = 0; y < v.n; y++) for (let x = 0; x < v.n; x++) { const q = v.dele.tiros[k(x, y)]; if (!q || q === 'duvida') o.push({ x, y, p: m[k(x, y)] || 0 }); } const max = Math.max(...o.map((c) => c.p));
    if (nivel < 2 && rnd() < (nivel < 0 ? 1 : nivel ? (ferido ? 0.3 : 0.8) : ferido ? 0.6 : 0.95)) { for (const c of o) c.p = rnd(); } else if (nivel === 2 && !ferido) { const men = Math.min(...v.dele.restam); for (const c of o) c.p = (c.p > max * 0.3 ? 1 : 0) + ((c.x + c.y) % men === 0 ? 1 : 0) + rnd() * 0.5; } else if (nivel === 3 && !ferido) { for (const c of o) c.p = c.p >= max * 0.5 ? 1 + rnd() : c.p / max; } else for (const c of o) c.p += rnd() * 1e-6 * (max || 1);
    o.sort((a, b) => b.p - a.p); return { o, ferido, m };
  }
  const PRESSA = { 0: 0.35, 1: 1, 2: 0.6, 3: 0.75, 4: 0.9 };
  /** devolve a ação do capitão. Se for um poder livre, ele joga de novo na mesma vez */
  function decidir(v, nivel, rnd = Math.random) {
    const { o, ferido, m } = melhor(v, nivel, rnd), l = v.meu, pode = (id) => l.tem.includes(id) && !l.usado && l.pol >= custo(l, id), tiro = { t: 'tiro', x: o[0].x, y: o[0].y }, soma = (cs) => cs.reduce((a, [x, y]) => a + (Math.min(1e6, m[k(x, y)] || 0)), 0), achado = Object.values(v.dele.sabe).includes('navio');
    if (l.usado || (rnd() > PRESSA[nivel] && !l.estreia)) return tiro; // estreia: o primeiro poder de um capitão sai assim que enche, para ser visto
    const visto = (b) => F.casas(b).some((c) => l.mar.sabe[k(...c)] === 'navio');
    for (const id of [...l.tem].sort(() => rnd() - 0.5)) { if (!pode(id)) continue;
      if (id === 'remendo') { const b = l.mar.barcos.filter((q) => !F.afundou(q) && !intacto(q)).sort((p, q) => q.furos.filter((f) => !f).length - p.furos.filter((f) => !f).length)[0]; if (b) { const [x, y] = F.casas(b)[b.furos.indexOf(true)]; return { t: id, x, y }; } }
      if (id === 'nevoa' && !l.nevoa) return { t: id };
      if (id === 'manobra') { const c = l.mar.barcos.map((b, i) => [b, i]).filter(([b]) => intacto(b)).sort((p, q) => visto(q[0]) - visto(p[0]) || q[0].tam - p[0].tam)[0]; if (c && (visto(c[0]) || l.pol >= 5)) { const w = lugares(l.mar, c[0]), risco = mapa({ n: v.n, dele: { tiros: l.mar.tiros, sabe: l.mar.sabe, perto: l.mar.perto, fundo: l.mar.barcos.filter(F.afundou).flatMap((b) => F.casas(b).map((q) => k(...q))), restam: F.restam(l.mar).map((b) => b.tam) } }).m, val = (o) => F.casas(c[0], o.x, o.y, o.h).reduce((a, q) => a + Math.min(1e9, risco[k(...q)] || 0), 0); if (w.length) { const o = w.map((q) => [q, val(q) * (1 + rnd() * 0.3)]).sort((p, q) => p[1] - q[1])[0]; if (visto(c[0]) || o[1] < val(c[0].x == null ? o[0] : c[0]) * 0.6) return { t: id, b: c[1], ...o[0] }; } } }
      if (id === 'salva' && o.length > 1 && (ferido || l.pol >= 8)) return { t: id, alvos: [[o[0].x, o[0].y], [o[1].x, o[1].y]] };
      if (id === 'fogo' && (ferido || l.pol >= 7)) return { t: id, x: tiro.x, y: tiro.y };
      if ((ferido || achado) && !l.estreia) continue;
      if (id === 'luneta' || id === 'estilhaco') { let q = null; for (let y = 1; y < v.n - 1; y++) for (let x = 1; x < v.n - 1; x++) { const s = soma(area(v.n, id, nvDe(l, id), x, y).filter(([a, b]) => !v.dele.tiros[k(a, b)] && !v.dele.sabe[k(a, b)])) * (1 + rnd() * 0.1); if (!q || s > q.s) q = { x, y, s }; } if (q?.s) return { t: id, x: q.x, y: q.y }; }
      if (id === 'ricochete') { let q = null; const pd = (x, y) => { const t = v.dele.tiros[k(x, y)]; return !t || t === 'duvida'; }; for (let y = 0; y < v.n; y++) for (let x = 0; x < v.n; x++) { if (!pd(x, y)) continue; const cs = []; for (let i = x; i < v.n && cs.length < pulos(l); i++) if (pd(i, y)) cs.push([i, y]); const s = soma(cs) * (1 + rnd() * 0.1); if (!q || s > q.s) q = { x, y, s }; } if (q?.s) return { t: id, x: q.x, y: q.y }; }
    }
    return tiro;
  }
  /** a vez inteira de um capitão (poder livre + tiro) */
  function vez(e, quem, nivel, rnd = Math.random) { const ev = comecar(e, quem); for (let i = 0; i < 3 && !e.fim; i++) { let a = decidir(vista(e, quem), nivel, rnd); let r = jogar(e, quem, a, rnd); if (!r) { a = { t: 'tiro', ...(([x, y]) => ({ x, y }))(livres(e.lados[1 - quem].mar)[0]) }; r = jogar(e, quem, a, rnd); } ev.push(...r); if (!LISTA[a.t]?.livre) break; } return ev; }
  return { SOBE, FIM, herdados, saber, niveis, batalha, nvDe, custo, area, pulos, dom, foto, LISTA, ORDEM, HAB, SEMPRE, CAMPANHA, DELES, TETO, novo, comecar, vale, serve, jogar, vista, decidir, vez, volta, centro, lugares, podeIr, livre, livres, vivo, intacto };
})();
if (typeof module !== 'undefined') module.exports = Poderes;
