// Sound of acrylic on wood, everything synthesised.
const Som = (() => {
  'use strict';
  const { tom, ruido } = Comum; let ult = {}, desl = null;
  const pode = (k, ms) => { const n = performance.now(); if (n - (ult[k] || 0) < ms) return false; ult[k] = n; return true; };
  const vol = (f, m) => Math.min(1, Math.pow(f / m, 0.8));
  function botao(f) { if (!pode('b', 28)) return; const v = vol(f, 200), k = 0.94 + Math.random() * 0.12; tom({ f: 2350 * k, ate: 2100 * k, d: 0.07, v: 0.16 * v, tipo: 'sine', a: 0.001 }); tom({ f: 3720 * k, d: 0.035, v: 0.09 * v, a: 0.001 }); tom({ f: 940 * k, ate: 700, d: 0.05, v: 0.13 * v, tipo: 'triangle', a: 0.001 }); ruido({ f: 4200, q: 0.8, d: 0.025, v: 0.2 * v }); }
  function bola(f) { if (!pode('l', 24)) return; const v = vol(f, 220), k = 0.95 + Math.random() * 0.1; tom({ f: 1250 * k, ate: 820, d: 0.05, v: 0.2 * v, tipo: 'triangle', a: 0.001 }); ruido({ f: 2400, q: 1.2, d: 0.03, v: 0.22 * v }); }
  function madeira(f) { if (!pode('m', 40)) return; const v = vol(f, 160); tom({ f: 210, ate: 120, d: 0.12, v: 0.34 * v, tipo: 'triangle', a: 0.001 }); ruido({ f: 620, q: 1.4, d: 0.07, v: 0.4 * v }); }
  function goleiro(f) { const v = vol(f, 150); tom({ f: 150, ate: 90, d: 0.16, v: 0.4 * v, a: 0.001 }); ruido({ f: 900, q: 0.7, d: 0.09, v: 0.35 * v }); }
  function trave(f) { const v = 0.4 + 0.6 * vol(f, 200); for (const [m, a] of [[1, 0.2], [2.76, 0.11], [5.4, 0.05]]) tom({ f: 640 * m, d: 0.7 / m, v: a * v, a: 0.001 }); }
  function rede() { ruido({ f: 2600, ate: 700, q: 0.6, d: 0.28, v: 0.3 }); }
  function palheta(f) { ruido({ f: 1700 + 1500 * f, q: 1.5, d: 0.03, v: 0.18 + 0.2 * f }); tom({ f: 520 + 260 * f, ate: 300, d: 0.05, v: 0.14 + 0.1 * f, tipo: 'triangle', a: 0.001 }); }
  function puxar(f) { if (pode('p', 45)) ruido({ f: 700 + 1400 * f, q: 3, d: 0.03, v: 0.05 }); }
  function apito(n = 1) { for (let k = 0; k < n; k++) for (let i = 0; i < (k === n - 1 ? 9 : 4); i++) { const em = k * 0.3 + i * 0.038; tom({ f: 2350 + (i % 2) * 130, d: 0.045, v: 0.075, tipo: 'square', em, a: 0.006 }); ruido({ f: 3200, q: 3, d: 0.045, v: 0.05, em }); } }
  function torcida(k = 1, d = 1.6) { ruido({ f: 620, ate: 1150, q: 0.7, d, v: 0.32 * k, a: d * 0.22 }); ruido({ f: 1500, ate: 1900, q: 0.9, d: d * 0.8, v: 0.13 * k, a: d * 0.3, em: 0.05 }); }
  function lamento() { ruido({ f: 760, ate: 330, q: 1.1, d: 0.9, v: 0.22, a: 0.12 }); }
  const corda = (f, em, v = 0.14, d = 0.9) => { tom({ f, d, v, tipo: 'triangle', em, a: 0.002 }); tom({ f: f * 2, d: d * 0.5, v: v * 0.35, em, a: 0.002 }); tom({ f: f * 3.01, d: d * 0.22, v: v * 0.2, em, a: 0.001 }); };
  // little nylon-string samba phrases
  function gol() { torcida(1, 2.2); [[196, 0], [247, 0.1], [294, 0.2], [392, 0.3], [330, 0.52], [392, 0.62], [494, 0.8]].forEach(([f, e]) => corda(f, e + 0.12, 0.17)); [0, 0.2, 0.5, 0.7, 1].forEach((e) => ruido({ f: 5200, q: 1.5, d: 0.05, v: 0.1, em: e + 0.12 })); }
  function sofreu() { lamento(); corda(247, 0.1, 0.12); corda(208, 0.32, 0.12); corda(165, 0.58, 0.14, 1.3); }
  function vitoria() { torcida(1, 3); [262, 330, 392, 523, 440, 523, 659, 784].forEach((f, i) => corda(f, 0.13 * i + (i > 3 ? 0.13 : 0), 0.17, 1.2)); [131, 196, 131, 262].forEach((f, i) => corda(f, i * 0.39, 0.16)); }
  function derrota() { [330, 311, 262, 220, 165].forEach((f, i) => corda(f, i * 0.26, 0.13, 1.3)); }
  function toque() { ruido({ f: 2600, q: 1.4, d: 0.025, v: 0.13 }); tom({ f: 1400, ate: 1000, d: 0.04, v: 0.08, tipo: 'triangle', a: 0.001 }); }
  function premio() { [523, 659, 784, 1047].forEach((f, i) => corda(f, i * 0.09, 0.13)); }
  // sliding on formica: one noise source whose gain follows the total speed
  function deslizar(v) {
    const c = Comum.audio(); if (!c || !Comum.mestre) return; if (!desl) { if (v <= 0) return; const b = c.createBuffer(1, c.sampleRate, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.6; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(Comum.mestre); s.start(); desl = { f, g }; }
    desl.g.gain.setTargetAtTime(Math.min(0.09, v * 0.00042), c.currentTime, 0.03); desl.f.frequency.setTargetAtTime(500 + Math.min(1500, v * 5), c.currentTime, 0.03);
  }
  return { botao, bola, madeira, goleiro, trave, rede, palheta, puxar, apito, torcida, lamento, gol, sofreu, vitoria, derrota, toque, premio, deslizar };
})();
