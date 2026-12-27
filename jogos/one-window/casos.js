// The fifteen files. pistas: [habit, 1 = negated].
// Seeds come proven from testes/sementes.mjs (sementes.js). livre = no clock and no wrong ending (first file only). isca/logo: see provar in regras.js.
(function (raiz) {
  const CASOS = [
    { id: 'recado', cena: 'predios', n: 5, dur: 110, de: 480, ate: 1720, pistas: [['poste'], ['tras']], semCarros: 1, livre: 1, isca: 1, logo: 13 },
    { id: 'faixa', cena: 'predios', n: 8, dur: 120, de: 420, ate: 1960, pistas: [['faixa'], ['poca']], isca: 1 },
    { id: 'coleira', cena: 'praca', n: 10, dur: 130, de: 300, ate: 2060, pistas: [['afaga'], ['banco']], caes: 3, isca: 1 },
    { id: 'chuva', cena: 'teatro', isca: 1, n: 11, dur: 130, de: 240, ate: 2160, pistas: [['seco'], ['poca']], chuva: [[14, 44], [72, 104]] },
    { id: 'vidro', cena: 'teatro', isca: 1, n: 13, dur: 140, pistas: [['espelho'], ['tira'], ['tras']] },
    { id: 'sino', cena: 'estacao', isca: 1, n: 13, dur: 140, pistas: [['relogio'], ['banco']], sinos: [12, 36, 60, 84, 108, 132] },
    { id: 'quepe', cena: 'praca', isca: 1, n: 13, dur: 140, pistas: [['guarda'], ['poste']], guarda: 1 },
    { id: 'iguais', cena: 'teatro', n: 13, dur: 150, pistas: [['tras'], ['poca'], ['poste', 1]], iguais: 1 },
    { id: 'apagao', cena: 'predios', n: 14, dur: 150, pistas: [['escuro'], ['faixa']], apagoes: [[16, 25], [54, 63], [92, 101], [128, 137]] },
    { id: 'sombra', cena: 'estacao', n: 15, dur: 150, pistas: [['segue'], ['jornal']] },
    { id: 'perna', cena: 'porto', n: 16, dur: 160, pistas: [['finge'], ['faixa']], guarda: 1 },
    { id: 'malas', cena: 'porto', n: 16, dur: 150, pistas: [['troca'], ['tras']] },
    { id: 'avesso', cena: 'praca', n: 17, dur: 150, pistas: [['avesso'], ['espelho']], chuva: [[20, 48], [76, 106], [130, 142]] },
    { id: 'bengala', cena: 'porto', n: 18, dur: 160, pistas: [['bengala'], ['relogio'], ['poste']], sinos: [14, 40, 66, 92, 118, 144], chuva: [[60, 90]] },
    { id: 'ultima', cena: 'estacao', n: 22, dur: 180, pistas: [['chapeu'], ['tras'], ['faixa'], ['banco', 1]], chuva: [[16, 44], [74, 104], [132, 156]], guarda: 1, caes: 2, sinos: [58, 118], apagoes: [[112, 119]] },
  ];
  // The photo wall between nights: after `depois` files, two of these photos share something. par = the right pair.
  const PAREDES = [
    { depois: 3, fotos: ['recado', 'faixa', 'coleira'], par: ['recado', 'faixa'] },
    { depois: 6, fotos: ['faixa', 'chuva', 'vidro', 'sino'], par: ['chuva', 'sino'] },
    { depois: 9, fotos: ['vidro', 'quepe', 'iguais', 'apagao'], par: ['quepe', 'apagao'] },
    { depois: 12, fotos: ['quepe', 'sombra', 'perna', 'malas'], par: ['sombra', 'perna'] },
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = Object.assign(CASOS, { PAREDES }); else { raiz.CASOS = CASOS; raiz.PAREDES = PAREDES; }
})(typeof window !== 'undefined' ? window : globalThis);
