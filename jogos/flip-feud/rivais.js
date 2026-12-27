// The twelve rivals of the Journey. Each one breaks memory in its own way.
(function (raiz) {
  'use strict';
  const V18 = [0, 19]; // two empty corners: 18 cards, six trios
  const RIVAIS = [
    { id: 'r1', poder: 'bis', regra: null, nivel: 'facil', vida: 10, cols: 3, lins: 3, vazios: [4], equipe: ['carneiro', 'bumbo', 'boxe'] },
    { id: 'r2', poder: 'luneta', regra: 'nevoa', nivel: 'facil', vida: 16, cols: 3, lins: 4, equipe: ['olho', 'maca', 'bumbo', 'pipoca'] },
    { id: 'r3', poder: 'lanterna', regra: 'troca', nivel: 'morno', vida: 18, cols: 4, lins: 4, equipe: ['polvo', 'tufao', 'pega', 'carneiro', 'tenda'] },
    { id: 'r4', poder: 'espelho', regra: 'carrossel', nivel: 'morno', vida: 20, equipe: ['piao', 'elefante', 'maca', 'boxe', 'coruja'] },
    { id: 'r5', poder: 'banana', regra: 'bigode', nivel: 'morno', vida: 20, equipe: ['guaxinim', 'macaco', 'tenda', 'sapo', 'rojao'] },
    { id: 'r6', poder: 'embalo', regra: 'trio', nivel: 'medio', vida: 16, vazios: V18, equipe: ['martelo', 'bumbo', 'bule'] },
    { id: 'r7', poder: 'pimenta', regra: 'relogio', nivel: 'medio', vida: 20, equipe: ['coruja', 'pega', 'piao', 'tatu', 'martelo'] },
    { id: 'r8', poder: 'rede', regra: 'ponta', nivel: 'medio', vida: 22, equipe: ['olho', 'macaco', 'baiacu', 'boxe', 'bule'] },
    { id: 'r9', poder: 'armadura', regra: 'frio', nivel: 'medio', vida: 22, equipe: ['sorvete', 'ourico', 'tatu', 'maca', 'martelo'] },
    { id: 'r10', poder: 'cadeado', regra: 'sombra', nivel: 'quente', vida: 22, equipe: ['guaxinim', 'coruja', 'polvo', 'tufao', 'carneiro'] },
    { id: 'r11', poder: 'polvora', regra: 'fogos', nivel: 'quente', vida: 24, equipe: ['bomba', 'rojao', 'baiacu', 'martelo', 'sapo'] },
    { id: 'r12', poder: 'varinha', regra: 'mestre', nivel: 'quente', vida: 28, equipe: ['martelo', 'macaco', 'elefante', 'tatu', 'pega'] },
  ];
  const INICIAIS = ['boxe', 'tenda', 'polvo', 'bomba', 'bule', 'olho'];
  // pairs with a power on the table: [from your troupe, from the rival's]. The rest only hit. One more at a time, with a fight or two to breathe
  const NA_MESA = [[0, 0], [0, 1], [1, 0], [1, 1], [1, 1], [1, 1], [1, 2], [2, 1], [2, 2], [2, 2], [2, 3], [3, 2]];
  // the power a fight brings in: exactly the fights where the count goes up. The last four wait for the encore
  const ENSINA = [null, 'escudo', null, 'cura', null, null, 'espiar', null, 'gelo', null, 'bomba', null], BIS = ['dobro', null, 'quatro', null, 'roubar', null, 'misturar'];
  // each rival carries one power; beating them hands it over. The bag grows with the collection
  const vagas = (n) => ({ A: n >= 9 ? 2 : 1, P: n >= 6 ? 2 : 1 });
  /** the newest powers that fit, for someone who has just beaten the first n rivals */
  function padrao(n, PODERES) { const g = RIVAIS.slice(0, n).map((r) => r.poder).reverse(), v = vagas(n); return ['A', 'P'].flatMap((t) => g.filter((p) => PODERES[p].tipo === t).slice(0, v[t])); }
  const ensina = (i, volta = 0) => (volta ? (volta === 1 && BIS[i]) || null : ENSINA[i]);
  /** card powers awake by fight i */
  const poderes = (i, volta = 0) => ['golpe', ...(volta ? ENSINA : ENSINA.slice(0, i + 1)), ...(volta > 1 ? BIS : volta ? BIS.slice(0, i + 1) : [])].filter(Boolean);
  /** how many pairs of fight i have a power on: [yours, the rival's]; from the encore on, half the table */
  function naMesa(i, volta = 0) { const r = RIVAIS[i], n = ((r.cols || 4) * (r.lins || 5) - (r.vazios?.length || 0)) / (r.regra === 'trio' ? 3 : 2), m = Math.floor(n / 2); return volta ? [Math.floor(m / 2), Math.ceil(m / 2)] : NA_MESA[i]; }
  /** the troupe's monsters whose power is on: the first ones in line that have one awake */
  const acesos = (equipe, quantos, lib, Regras, trio) => equipe.filter((id) => { const p = Regras.CRIATURAS[id].poder; return p !== 'golpe' && lib.includes(p) && !(trio && p === 'quatro'); }).slice(0, quantos);
  /** volta: 0 first tour, 1+ encore (harder heads, more life). ate: furthest fight already reached */
  function config(i, equipe, Regras, rnd, volta = 0, ate = i, poderes_ = []) {
    const r = RIVAIS[i], cols = r.cols || 4, lins = r.lins || 5, trio = r.regra === 'trio', n = (cols * lins - (r.vazios?.length || 0)) / (trio ? 3 : 2), poderDe = (id) => Regras.CRIATURAS[id].poder;
    const lib = poderes(Math.max(i, ate), volta), [meuN, deleN] = naMesa(i, volta), metade = Math.floor(n / 2), combina = new Set(poderes_.map((p) => Regras.PODERES[p].naipe));
    const todos = Regras.embaralhar(Object.keys(Regras.CRIATURAS), rnd), pode = (id) => acesos([id], 1, lib, Regras, trio).length > 0, ens = ensina(i, volta);
    const luz = acesos(equipe, meuN, lib, Regras, trio); // these always come along
    const meus = [...equipe].sort((a, b) => luz.includes(b) - luz.includes(a) || combina.has(Regras.naipeDe(b)) - combina.has(Regras.naipeDe(a))).slice(0, n - metade), livre = (id) => !meus.includes(id);
    const novo = ens && [...r.equipe, ...todos].find((id) => poderDe(id) === ens && livre(id)); // the newcomer is on the rival's side, unless every one of them is in your troupe
    const quer = deleN + meuN - luz.length, luzD = [...new Set([...(novo ? [novo] : []), ...[...r.equipe, ...todos].filter((id) => pode(id) && livre(id))])].slice(0, quer);
    const deles = [...new Set([...luzD, ...r.equipe.filter(livre), ...todos.filter(livre)])].slice(0, n - meus.length);
    const ordem = ['facil', 'morno', 'medio', 'quente', 'dificil'], nivel = ordem[Math.min(4, ordem.indexOf(r.nivel) + volta * 2)];
    return { nivel, cfg: { cols, lins, vazios: r.vazios, regra: r.regra, criaturas: Regras.embaralhar([...meus, ...deles], rnd), ligados: [...luz, ...luzD], equipes: [meus, deles], poderes: [poderes_, [r.poder]], vidas: [i || volta ? 20 : 24, r.vida + volta * 5] } };
  }
  /** a loose table (against the computer, two players): ten monsters, n of them with a power, only of the kinds given */
  function mesa(n, tipos, Regras, rnd) { const v = Regras.embaralhar(Object.keys(Regras.CRIATURAS), rnd), luz = v.filter((id) => tipos.includes(Regras.CRIATURAS[id].poder) && Regras.CRIATURAS[id].poder !== 'golpe').slice(0, n); return { criaturas: Regras.embaralhar([...luz, ...v.filter((id) => !luz.includes(id)).slice(0, 10 - n)], rnd), ligados: luz, vidas: [20, 20] }; }
  const Rivais = { RIVAIS, INICIAIS, ENSINA, BIS, NA_MESA, ensina, naMesa, acesos, mesa, vagas, padrao, poderes, config }; if (typeof module !== 'undefined' && module.exports) module.exports = Rivais; else raiz.Rivais = Rivais;
})(this);
