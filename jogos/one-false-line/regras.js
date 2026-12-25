// Regras do One False Line (sem DOM). Roda no navegador e no Node.
(function (raiz) {
  'use strict';
  const INICIAL = 5, MAXIMO = 20, POR_EDICAO = 5;
  const edicoes = (verbetes) => Math.max(...verbetes.map((v) => v.ed));
  const daEdicao = (verbetes, n) => verbetes.filter((v) => v.ed === n).map((v) => v.id);
  /** Edição misturada: primeiro o que a pessoa errou (1), depois o resto; categorias diferentes quando dá. */
  function misturada(verbetes, vistos, r = Math.random) {
    const o = verbetes.map((v) => ({ v, k: (vistos[v.id] === 1 ? 0 : 1) + r() * 0.9 })).sort((a, b) => a.k - b.k).map((x) => x.v);
    const saida = [], cats = new Set();
    for (const v of o) if (saida.length < POR_EDICAO && !cats.has(v.cat)) { saida.push(v.id); cats.add(v.cat); }
    return saida;
  }
  /** estreia = 1ª edição: a 1ª página não tem aposta (acertar dá 1 selo, errar não custa nada); da 2ª em diante, vale a regra toda.
      livre = partida inteira sem aposta (releitura e partidas salvas antes da v3) */
  const nova = (ids, estreia = false) => ({ ids, i: 0, livre: false, estreia, selos: INICIAL, lances: [] });
  const semAposta = (p, i = p.i) => p.livre || (!!p.estreia && i === 0);
  const apostaMaxima = (p) => (semAposta(p) ? 1 : Math.min(3, p.selos));
  /** acertos seguidos até o último lance */
  const seguidos = (p) => { let n = 0; for (let k = p.lances.length - 1; k >= 0 && p.lances[k].certo; k--) n++; return n; };
  /** marca a frase e aposta; devolve { certo, aposta } */
  function lance(p, verbete, frase, aposta) {
    if (acabou(p) || p.lances.length > p.i) throw new Error('lance fora de hora');
    if (!(aposta >= 1 && aposta <= apostaMaxima(p))) throw new Error('aposta inválida');
    const certo = frase === verbete.x;
    p.selos += certo ? aposta : semAposta(p) ? 0 : -aposta;
    p.lances.push(p.lupa?.i === p.i ? { frase, aposta, certo, lupa: 1 } : { frase, aposta, certo });
    return { certo, aposta };
  }
  const recolhida = (p) => !p.livre && p.selos <= 0;
  const acabou = (p) => recolhida(p) || p.i >= p.ids.length;
  const proximo = (p) => { if (p.lances.length > p.i) p.i++; return !acabou(p); };
  /** 0 recolhida, 1 fraca, 2 boa, 3 ótima, 4 impecável */
  function nota(p) {
    if (recolhida(p)) return 0;
    if (p.livre) return p.selos >= 5 ? 4 : p.selos === 4 ? 3 : p.selos === 3 ? 2 : 1;
    return p.selos >= (p.estreia ? MAXIMO - 2 : MAXIMO) ? 4 : p.selos >= 13 ? 3 : p.selos >= 8 ? 2 : 1;
  }
  // ---------- progressão (rodada 4)
  /** gravura de cada verbete: 0 nunca vista, 1 só a tinta preta (errou), 2 colorida (achou a mentira), 3 dourada (achou apostando 3, sem lupa) */
  const valeGravura = (l) => (!l.certo ? 1 : l.aposta === 3 && !l.lupa ? 3 : 2);
  const coloridas = (g) => Object.values(g).filter((x) => x >= 2).length;
  /** cargos: ao chegar em `n` gravuras coloridas a pessoa sobe e ganha `premio` */
  const CARGOS = [{ n: 0, id: 'aprendiz', premio: '' }, { n: 3, id: 'conferente', premio: 'lupa' }, { n: 8, id: 'revisor', premio: 'rubra' }, { n: 14, id: 'redator', premio: 'lupa2' }, { n: 21, id: 'editor', premio: 'noite' }, { n: 30, id: 'chefe', premio: 'lapis' }, { n: 40, id: 'mestre', premio: 'ouro' }];
  const cargo = (n) => CARGOS.reduce((c, x, i) => (n >= x.n ? i : c), 0);
  const tem = (n, premio) => CARGOS.some((c) => c.premio === premio && n >= c.n);
  const lupasPorEdicao = (n) => (tem(n, 'lupa2') ? 2 : tem(n, 'lupa') ? 1 : 0);
  /** a lupa confirma uma das verdadeiras: devolve o índice da frase, ou -1 se não dá para usar */
  function usarLupa(p, verbete, r = Math.random) {
    if (!(p.lupas > 0) || p.lances.length > p.i || p.lupa?.i === p.i) return -1;
    const v = [0, 1, 2, 3].filter((k) => k !== verbete.x), k = v[Math.floor(r() * v.length)];
    p.lupas--; p.lupa = { i: p.i, k }; return k;
  }
  const api = { valeGravura, coloridas, CARGOS, cargo, tem, lupasPorEdicao, usarLupa, INICIAL, MAXIMO, POR_EDICAO, edicoes, daEdicao, misturada, nova, semAposta, seguidos, apostaMaxima, lance, acabou, recolhida, proximo, nota };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Regras = api;
})(this);
