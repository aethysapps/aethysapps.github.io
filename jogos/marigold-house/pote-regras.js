// Mosslight Jar: how a terrarium lives. No DOM. Time is measured in days (fractions allowed).
(function (raiz) {
  'use strict';
  // tipo: musgo | planta | enfeite | bicho. agua = comfortable moisture range (0..100). alt = adult height as a fraction of the jar body
  const ESPECIES = {
    'musgo-almofada': { tipo: 'musgo', agua: [45, 95], alt: 0.11, onda: 0.02, nivel: 0 },
    'musgo-pluma': { tipo: 'musgo', agua: [50, 95], alt: 0.14, onda: 0.06, nivel: 0 },
    samambaia: { tipo: 'planta', agua: [50, 90], alt: 0.44, onda: 0.16, nivel: 0 },
    fitonia: { tipo: 'planta', agua: [45, 85], alt: 0.25, onda: 0.07, nivel: 0 },
    pilea: { tipo: 'planta', agua: [30, 68], alt: 0.37, onda: 0.13, nivel: 0 },
    'musgo-estrela': { tipo: 'musgo', agua: [45, 90], alt: 0.13, onda: 0.05, nivel: 1 },
    hera: { tipo: 'planta', agua: [35, 75], alt: 0.38, onda: 0.15, nivel: 1 },
    cogumelos: { tipo: 'planta', agua: [60, 96], alt: 0.19, onda: 0.04, nivel: 1 },
    violeta: { tipo: 'planta', agua: [40, 72], alt: 0.24, onda: 0.08, nivel: 2 },
    palmeira: { tipo: 'planta', agua: [35, 72], alt: 0.5, onda: 0.14, nivel: 2 },
    begonia: { tipo: 'planta', agua: [50, 82], alt: 0.34, onda: 0.1, nivel: 2 },
    rocha: { tipo: 'enfeite', alt: 0.13, onda: 0, nivel: 0 },
    tronco: { tipo: 'enfeite', alt: 0.11, onda: 0, nivel: 0 },
    lanterna: { tipo: 'enfeite', alt: 0.24, onda: 0, nivel: 1 },
    caracol: { tipo: 'bicho', alt: 0.085, onda: 0, nivel: 1 },
    joaninha: { tipo: 'bicho', alt: 0.05, onda: 0, nivel: 1 },
    sapo: { tipo: 'bicho', alt: 0.09, onda: 0, nivel: 2 },
  };
  const COLUNAS = 40, MAX_ITENS = 16, DIAS_FLOR = 7;
  const MINIMO = { pedra: 0.06, terra: 0.1 }; // average layer height needed, fraction of the jar body
  const novoPote = () => ({ pedra: Array(COLUNAS).fill(0), carvao: Array(COLUNAS).fill(0), terra: Array(COLUNAS).fill(0), itens: [], umidade: 38, dia: 0, mofo: 0, florido: false, visitou: false, nome: '' });
  const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  const vivos = (p) => p.itens.filter((i) => ESPECIES[i.esp].tipo === 'planta' || ESPECIES[i.esp].tipo === 'musgo');
  const temDreno = (p) => media(p.pedra) >= MINIMO.pedra * 0.8;
  const temCarvao = (p) => media(p.carvao) >= 0.012;

  /** how a plant feels right now: 'bem' | 'sede' | 'molhada' */
  function humor(p, it) { const [a, b] = ESPECIES[it.esp].agua; return p.umidade < a ? 'sede' : p.umidade > b ? 'molhada' : 'bem'; }

  /** advance the jar by `dias`; returns the list of things that happened */
  function passar(p, dias, sorte = Math.random) {
    const feitos = [];
    let resta = Math.min(dias, 30);
    while (resta > 1e-6) {
      const d = Math.min(0.125, resta); resta -= d; p.dia += d;
      p.umidade = Math.max(0, p.umidade - 15 * d * (temDreno(p) ? 1 : 0.6));
      const encharcado = p.umidade > (temDreno(p) ? 92 : 68);
      p.mofo = Math.max(0, Math.min(100, p.mofo + d * (encharcado ? (temCarvao(p) ? 9 : 26) : -14)));
      for (const it of vivos(p)) {
        const h = humor(p, it), [a, b] = ESPECIES[it.esp].agua;
        const longe = h === 'sede' ? a - p.umidade : h === 'molhada' ? p.umidade - b : 0;
        let ds = h === 'bem' ? 0.35 : -Math.min(0.34, 0.06 + longe / 110);
        if (p.mofo > 35) ds -= 0.2;
        it.saude = Math.max(0, Math.min(1, it.saude + ds * d));
        it.idade += d * (h === 'bem' ? 1 : 0.35) * it.saude;
      }
    }
    // a visitor moves into a damp, mossy jar
    if (!p.visitou && p.dia >= 2.9 && p.umidade > 25 && vivos(p).some((i) => ESPECIES[i.esp].tipo === 'musgo' && i.saude > 0.6) && !p.itens.some((i) => i.esp === 'caracol')) {
      p.visitou = true; p.itens.push({ esp: 'caracol', x: 0.2 + sorte() * 0.6, z: 0.8, idade: 0, saude: 1, n: sorte() }); feitos.push('visita');
    }
    return feitos;
  }
  const vicosos = (p) => vivos(p).filter((i) => i.saude >= 0.55);
  const flor = (p) => !p.florido && p.dia >= DIAS_FLOR - 0.01 && vicosos(p).length >= 4 && p.mofo < 40;
  const murchou = (p) => { const v = vivos(p); return !p.florido && v.length > 0 && p.dia > 0.5 && v.every((i) => i.saude <= 0.05); };
  /** size of a plant relative to its adult size */
  const porte = (it) => 0.5 + 0.5 * (1 - Math.exp(-it.idade / 3.4));

  const api = { ESPECIES, COLUNAS, MAX_ITENS, DIAS_FLOR, MINIMO, novoPote, media, vivos, vicosos, temDreno, temCarvao, humor, passar, flor, murchou, porte };
  if (typeof module !== 'undefined') module.exports = api; else raiz.PoteRegras = api;
})(typeof self !== 'undefined' ? self : this);
