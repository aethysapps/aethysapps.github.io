// Chalkboard problems: one flick, one goal. eu: my buttons, ele: rivals, g: keeper x,y (you attack upwards)
const Desafios = (() => {
  'use strict';
  const R = typeof Regras !== 'undefined' ? Regras : require('./regras.js');
  const LISTA = [
    { b: [55, 28], eu: [[65, 39]], ele: [], g: [57, 5] },
    { b: [18, 35], eu: [[10, 53]], ele: [[37, 21]], g: [50, 5] },
    { b: [45, 34], eu: [[44, 52]], ele: [[31, 14], [54, 10]], g: [49, 5] },
    { b: [56, 34], eu: [[59, 52]], ele: [[51, 13], [63, 26], [66, 11]], g: [55, 5] },
    { b: [12, 14], eu: [[4, 20]], ele: [[28, 14], [28, 4]], g: [47, 7] },
    { b: [71, 51], eu: [[75, 63]], ele: [[58, 40], [43, 22], [78, 27]], g: [56, 5] },
    { b: [56, 40], eu: [[49, 55]], ele: [[67, 30], [56, 29], [68, 13], [38, 25]], g: [50, 5] },
    { b: [25, 53], eu: [[21, 71]], ele: [[35, 25], [58, 13], [37, 39], [18, 35], [28, 17]], g: [51, 5] },
    { b: [72, 36], eu: [[63, 52]], ele: [[51, 27], [77, 25], [57, 10], [45, 12]], g: [49, 5] },
    { b: [68, 58], eu: [[58, 68]], ele: [[48, 20], [47, 44], [61, 15]], g: [47, 5] },
    { b: [59, 47], eu: [[50, 59]], ele: [[72, 35], [40, 13], [57, 36], [55, 25]], g: [48, 5] },
    { b: [41, 44], eu: [[34, 56]], ele: [[64, 15], [45, 15], [34, 19], [37, 33], [49, 25]], g: [56, 5] },
    { b: [46, 39], eu: [[59, 52]], ele: [[32, 23], [64, 23], [56, 14], [43, 26], [32, 13]], g: [56, 5] },
    { b: [50, 51], eu: [[38, 66]], ele: [[46, 40], [34, 39], [62, 36], [56, 24], [38, 23]], g: [56, 5] },
    { b: [70, 43], eu: [[72, 56]], ele: [[65, 34], [57, 16], [52, 25], [73, 17], [45, 17], [77, 27]], g: [56, 5] },
  ];
  function montar(i) {
    const c = LISTA[i], S = R.nova({ avisar: true }); S.d.length = 1; S.d[0].x = c.b[0]; S.d[0].y = c.b[1];
    const mol = { r: R.RB, m: R.MB, vx: 0, vy: 0, w: 0, a: 0, z: 0, vz: 0 }; c.eu.forEach(([x, y], n) => S.d.push({ ...mol, t: 0, n, x, y })); c.ele.forEach(([x, y], n) => S.d.push({ ...mol, t: 1, n, x, y }));
    S.gk[1] = { x: c.g[0], y: c.g[1] }; S.vez = 0; S.toques = 1; S.aviso = true; return S;
  }
  const valeu = (S) => S.L.gol === 0 && !S.L.falta;
  return { LISTA, montar, valeu };
})();
if (typeof module !== 'undefined') module.exports = Desafios;
