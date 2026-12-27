// All sound is synthesised: heavy hits are a low falling tone + dark noise + a short bright crack.
const Som = (() => {
  'use strict'; const { tom, ruido } = Comum;
  const baque = (f = 90, v = 0.5, d = 0.22) => { tom({ f, ate: f * 0.35, d, v, tipo: 'sine', a: 0.002 }); ruido({ f: 420, ate: 90, d: d * 0.8, v: v * 0.7, tipo: 'lowpass' }); };
  const vela = (f, d, v, em = 0) => { tom({ f, d, v, tipo: 'sine', em }); tom({ f: f * 2.76, d: d * 0.6, v: v * 0.4, em }); tom({ f: f * 5.4, d: d * 0.25, v: v * 0.2, em }); };
  const S = {
    besta() { baque(120, 0.42, 0.14); ruido({ f: 2600, ate: 700, d: 0.05, v: 0.35, q: 0.7 }); tom({ f: 310, ate: 150, d: 0.12, v: 0.14, tipo: 'triangle' }); },
    bacamarte() { baque(75, 0.9, 0.42); ruido({ f: 1500, ate: 140, d: 0.38, v: 0.75, tipo: 'lowpass' }); ruido({ f: 5200, d: 0.05, v: 0.3 }); ruido({ f: 3800, ate: 2500, d: 0.5, v: 0.05, em: 0.1, tipo: 'highpass' }); },
    sino() { vela(196, 1.6, 0.34); vela(294, 1.1, 0.12, 0.01); baque(70, 0.35, 0.3); },
    lanterna() { ruido({ f: 700, ate: 380, d: 0.17, v: 0.16, tipo: 'lowpass', a: 0.03 }); },
    cinzel() { ruido({ f: 3400, ate: 1500, d: 0.06, v: 0.24, q: 2 }); baque(150, 0.22, 0.08); },
    espelho() { [523, 659, 988].forEach((f, i) => tom({ f, ate: f * 0.5, d: 0.5, v: 0.1, em: i * 0.012, tipo: 'triangle' })); baque(60, 0.55, 0.4); ruido({ f: 4200, ate: 900, d: 0.3, v: 0.12, q: 3 }); },
    acerto(crit) { ruido({ f: 900, ate: 250, d: 0.09, v: 0.4, q: 0.8 }); baque(crit ? 78 : 110, crit ? 0.6 : 0.34, crit ? 0.2 : 0.11); if (crit) { ruido({ f: 2300, d: 0.03, v: 0.4, q: 1.2 }); vela(740, 0.22, 0.09); } },
    tinido() { vela(1180, 0.25, 0.12); ruido({ f: 3000, d: 0.04, v: 0.25, q: 3 }); },
    morte(grande) { ruido({ f: 1300, ate: 160, d: grande ? 1.4 : 0.5, v: grande ? 0.6 : 0.36, tipo: 'lowpass' }); for (let i = 0; i < (grande ? 14 : 5); i++) ruido({ f: 1100 + Math.random() * 1500, d: 0.035, v: 0.24, q: 7, em: 0.04 + i * 0.055 + Math.random() * 0.03 }); baque(grande ? 48 : 85, grande ? 0.9 : 0.4, grande ? 0.9 : 0.25); },
    explode() { baque(58, 0.85, 0.5); ruido({ f: 1100, ate: 90, d: 0.55, v: 0.6, tipo: 'lowpass' }); },
    prepara(q) { const f = { esq: 210, mor: 620, mon: 330, urn: 150, cav: 120, esp: 480 }[q] || 85; if (q === 'esq' || q === 'cav') ruido({ f: 2600, ate: 4200, d: 0.22, v: 0.13, q: 5 }); tom({ f, ate: f * 1.5, d: 0.3, v: 0.12, tipo: 'triangle', a: 0.05 }); },
    golpe() { ruido({ f: 700, ate: 2200, d: 0.12, v: 0.22, q: 1.4, a: 0.03 }); },
    bola() { ruido({ f: 500, ate: 1400, d: 0.3, v: 0.22, q: 1, a: 0.04 }); tom({ f: 160, ate: 90, d: 0.28, v: 0.14, tipo: 'triangle' }); },
    estoura() { ruido({ f: 900, ate: 200, d: 0.16, v: 0.14, tipo: 'lowpass' }); },
    ergue() { baque(140, 0.2, 0.08); ruido({ f: 1700, d: 0.05, v: 0.14, q: 3 }); }, baixa() { ruido({ f: 900, d: 0.05, v: 0.08, q: 2 }); },
    aparo() { vela(880, 0.7, 0.24); vela(1320, 0.5, 0.12, 0.015); ruido({ f: 4200, d: 0.06, v: 0.4, q: 1.5 }); baque(95, 0.6, 0.22); },
    bloqueio() { baque(105, 0.65, 0.2); ruido({ f: 1300, ate: 500, d: 0.1, v: 0.45, q: 2 }); }, quebra() { for (let i = 0; i < 6; i++) ruido({ f: 800 + Math.random() * 1400, d: 0.07, v: 0.35, q: 4, em: i * 0.035 }); baque(70, 0.6, 0.35); },
    dano() { baque(64, 0.95, 0.36); ruido({ f: 700, ate: 120, d: 0.26, v: 0.55, tipo: 'lowpass' }); tom({ f: 196, ate: 98, d: 0.4, v: 0.16, tipo: 'sawtooth' }); },
    moeda() { const f = 1300 + Math.random() * 300; tom({ f, d: 0.07, v: 0.06, tipo: 'triangle' }); tom({ f: f * 1.5, d: 0.14, v: 0.05, em: 0.045, tipo: 'triangle' }); },
    cura() { [392, 494, 587].forEach((f, i) => tom({ f, d: 0.5, v: 0.1, em: i * 0.07, a: 0.03 })); }, bau() { baque(120, 0.4, 0.16); ruido({ f: 600, ate: 1500, d: 0.35, v: 0.14, q: 6 }); [523, 659, 784].forEach((f, i) => vela(f, 0.5, 0.09, 0.2 + i * 0.08)); },
    portas() { baque(46, 0.8, 1.1); ruido({ f: 260, ate: 130, d: 1.2, v: 0.5, tipo: 'lowpass', a: 0.1 }); [196, 294, 392].forEach((f, i) => vela(f, 1.4, 0.12, 0.15 + i * 0.12)); },
    entra() { ruido({ f: 300, ate: 80, d: 0.9, v: 0.5, tipo: 'lowpass', a: 0.06 }); for (let i = 0; i < 5; i++) baque(90 - i * 6, 0.3 - i * 0.04, 0.12), ruido({ f: 500, d: 0.05, v: 0.16, em: 0.18 * i }); },
    chefe() { [55, 58.3, 82.4].forEach((f) => { tom({ f, d: 2.2, v: 0.22, tipo: 'sawtooth', a: 0.12 }); }); baque(40, 1, 1.2); vela(110, 2.4, 0.3); },
    reliquia() { [294, 440, 587, 880].forEach((f, i) => vela(f, 0.9, 0.12, i * 0.075)); baque(80, 0.3, 0.2); }, toque() { baque(170, 0.24, 0.07); ruido({ f: 1500, d: 0.03, v: 0.14, q: 3 }); },
    treva() { [73, 77.8, 110].forEach((f) => tom({ f, d: 2.6, v: 0.18, tipo: 'sawtooth', a: 0.3 })); }, tique(f) { ruido({ f: f ? 2100 : 1600, d: 0.03, v: 0.16, q: 8 }); }, coracao() { baque(52, 0.4, 0.13); setTimeout(() => baque(46, 0.28, 0.13), 170); },
    passo(n) { ruido({ f: n & 1 ? 260 : 320, ate: 120, d: 0.07, v: 0.11, tipo: 'lowpass' }); }, carga() { tom({ f: 220, ate: 660, d: 0.3, v: 0.12, tipo: 'triangle' }); vela(990, 0.4, 0.08, 0.2); },
    vitoria() { [[196, 294, 392], [220, 330, 440], [262, 392, 523], [294, 440, 587, 740]].forEach((a, i) => a.forEach((f) => { tom({ f, d: i === 3 ? 3 : 0.75, v: 0.1, em: i * 0.55, tipo: 'triangle', a: 0.04 }); vela(f * 2, 0.8, 0.03, i * 0.55); })); }, derrota() { [[220, 262], [196, 247], [147, 175, 220]].forEach((a, i) => a.forEach((f) => tom({ f, d: i === 2 ? 2.8 : 0.9, v: 0.13, em: i * 0.7, tipo: 'triangle', a: 0.05 }))); },
  };
  // music: a slow organ and a walking bass; drums join when something is awake
  const BAIXO = [[0, 0, 7, 0, 3, 0, 7, 5], [-4, -4, 3, -4, 0, 0, 3, 2], [-7, -7, 0, -7, -4, -4, 0, -2], [-5, -5, 2, -5, -1, -1, 2, -1]], ACORDE = [[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-5, -1, 2]]; let prox = 0, passo = 0;
  function musica(tema, tensao, ligada) {
    const c = Comum.audio(); if (!c || !ligada || Comum.mudo || c.state !== 'running') { prox = 0; return; } const q = c.currentTime, raiz = [73.4, 65.4, 69.3][tema] || 73.4, bat = tensao > 1 ? 0.2 : tensao ? 0.235 : 0.3; if (prox < q) prox = q + 0.05;
    while (prox < q + 0.12) { const em = Math.max(0, prox - q), i = passo % 8, cp = (passo >> 3) % 4, nota = (n) => raiz * 2 ** (n / 12);
      if (tensao || i % 2 === 0) { const f = nota(BAIXO[cp][i]); tom({ f, d: bat * 1.5, v: tensao ? 0.15 : 0.09, tipo: 'triangle', em, a: 0.01 }); if (tensao) tom({ f: f * 2, d: bat * 0.7, v: 0.035, tipo: 'sawtooth', em }); }
      if (i === 0) for (const n of ACORDE[cp]) { tom({ f: nota(n + 12), d: bat * 9, v: 0.028, tipo: 'triangle', em, a: 0.35 }); tom({ f: nota(n + 24) * 1.003, d: bat * 9, v: 0.011, em, a: 0.5 }); }
      if (tensao) { if (i === 0 || i === 3 || (tensao > 1 && i === 6)) { tom({ f: 95, ate: 38, d: 0.17, v: 0.3, em }); ruido({ f: 220, d: 0.06, v: 0.12, tipo: 'lowpass', em }); } if (i === 4) ruido({ f: 1500, d: 0.1, v: 0.12, q: 0.8, em }); if (i % 2) ruido({ f: 6000, d: 0.025, v: 0.035, tipo: 'highpass', em }); }
      passo++; prox += bat; }
  }
  return { ...S, musica };
})();
