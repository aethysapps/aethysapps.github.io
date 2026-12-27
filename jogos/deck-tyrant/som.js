// Sounds of wood, paper, iron and wax, plus the boss voice: a sawtooth throat through two moving formants that follows the vowels of the line.
const Som = (() => {
  'use strict';
  const { tom, ruido, vibrar } = Comum;
  const VOGAL = { a: [730, 1190], e: [480, 1850], i: [300, 2200], o: [500, 880], u: [320, 760] };
  // f = pitch Hz, k = formant size (smaller = bigger beast), r = syllables per second, s = breath, tipo
  const VOZ = { porteiro: { f: 58, k: 0.72, r: 5, s: 0.25 }, sapo: { f: 66, k: 0.62, r: 4.6, s: 0.4 }, pega: { f: 165, k: 1.1, r: 8.5, s: 0.3 }, bobo: { f: 112, k: 0.95, r: 8, s: 0.2 }, arquivista: { f: 92, k: 0.86, r: 5.4, s: 0.6 }, relojoeiro: { f: 78, k: 0.92, r: 6.4, s: 0.12, tipo: 'square' }, esfinge: { f: 74, k: 0.8, r: 4.4, s: 0.5 }, tirano: { f: 44, k: 0.66, r: 4.2, s: 0.45 } };
  let falas = [], voz = Comum.ls.ler('dt.voz', true), pulso = 0;
  function falar(texto, quem, mente) {
    const p = VOZ[quem], sil = (texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[aeiou]+|[.,!?]/g) || []).slice(0, 26); let q = 0.05; const agora = performance.now() / 1000; falas = [];
    const c = voz && !Comum.mudo ? Comum.audio() : null; let osc, g, f1, f2, w;
    if (c) {
      w = c.currentTime; osc = c.createOscillator(); osc.type = p.tipo || 'sawtooth'; const sub = c.createOscillator(); sub.type = 'triangle'; g = c.createGain(); g.gain.value = 0; f1 = c.createBiquadFilter(); f2 = c.createBiquadFilter(); f1.type = f2.type = 'bandpass'; f1.Q.value = 5; f2.Q.value = 8;
      const m = c.createGain(), g1 = c.createGain(), g2 = c.createGain(); g1.gain.value = 1.5; g2.gain.value = 0.8; osc.connect(f1); osc.connect(f2); sub.connect(g1); f1.connect(g1); f2.connect(g2); g1.connect(g); g2.connect(g); m.gain.value = 0.34; g.connect(m); m.connect(Comum.mestre);
      falar.fim?.(); falar.fim = () => { try { g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0, c.currentTime, 0.03); osc.stop(c.currentTime + 0.2); sub.stop(c.currentTime + 0.2); } catch { /* ended */ } };
      osc.start(w); sub.start(w); falar.sub = sub;
    }
    sil.forEach((s, i) => {
      if (/[.,!?]/.test(s)) { q += 0.16; return; } const d = (1 / p.r) * (0.8 + Math.random() * 0.4), [a, b] = VOGAL[s[0]], cai = 1.12 - 0.24 * (i / sil.length) + (Math.random() - 0.5) * (mente ? 0.34 : 0.12); falas.push([agora + q, agora + q + d * 0.8]);
      if (c) { const z = w + q; osc.frequency.setTargetAtTime(p.f * cai, z, 0.03); falar.sub.frequency.setTargetAtTime(p.f * cai, z, 0.03); f1.frequency.setTargetAtTime(a * p.k, z, 0.025); f2.frequency.setTargetAtTime(b * p.k, z, 0.025); g.gain.setTargetAtTime(0.5, z, 0.018); g.gain.setTargetAtTime(0.03, z + d * 0.62, 0.03); ruido({ f: b * p.k * 1.6, q: 1.5, d: 0.06, v: 0.10 * p.s, em: q }); }
      q += d;
    });
    if (c) { g.gain.setTargetAtTime(0, w + q, 0.05); osc.stop(w + q + 0.4); falar.sub.stop(w + q + 0.4); }
    return q * 1000;
  }
  const boca = () => { const a = performance.now() / 1000; for (const [i, f] of falas) if (a >= i && a < f) return Math.sin(((a - i) / (f - i)) * Math.PI); return 0; };
  const s = {
    toque: () => { ruido({ f: 1900, q: 2, d: 0.04, v: 0.16 }); vibrar(8, 60); },
    carta: (em = 0) => ruido({ f: 2600, ate: 900, q: 0.8, d: 0.09, v: 0.2, em }),
    larga: () => { ruido({ f: 700, q: 1.2, d: 0.07, v: 0.22 }); vibrar(6, 50); },
    voo: () => ruido({ f: 500, ate: 3200, q: 1.1, d: 0.24, v: 0.2, a: 0.1 }),
    acerto: (f) => { tom({ f: 130 + 40 * f, ate: 38, d: 0.32 + 0.2 * f, v: 0.5, tipo: 'sine' }); ruido({ f: 900, ate: 180, q: 0.7, d: 0.2 + 0.1 * f, v: 0.45 }); if (f > 0.6) ruido({ f: 3600, q: 3, d: 0.3, v: 0.12 }); vibrar(20 + 40 * f, 160); },
    vazio: () => { tom({ f: 160, ate: 110, d: 0.18, v: 0.25, tipo: 'triangle' }); ruido({ f: 400, q: 2, d: 0.12, v: 0.2 }); },
    ferro: () => { for (const [i, f] of [523, 1210, 1874].entries()) tom({ f, d: 0.35 - i * 0.08, v: 0.09, tipo: 'triangle' }); ruido({ f: 4200, q: 4, d: 0.05, v: 0.2 }); },
    escudo: () => { tom({ f: 392, d: 0.3, v: 0.13, tipo: 'triangle' }); tom({ f: 1050, d: 0.16, v: 0.05 }); ruido({ f: 1500, q: 3, d: 0.06, v: 0.16 }); },
    cura: () => { [330, 415, 494].forEach((f, i) => tom({ f, d: 0.5, v: 0.1, a: 0.04, em: i * 0.07 })); },
    levou: (f) => { tom({ f: 82, ate: 30, d: 0.5, v: 0.6 }); ruido({ f: 300, ate: 90, q: 0.6, d: 0.35, v: 0.5 }); vibrar(50 + 60 * f, 255); },
    selo: () => { ruido({ f: 2400, ate: 300, q: 0.8, d: 0.4, v: 0.5 }); [98, 147, 104].forEach((f, i) => tom({ f, d: 1.3, v: 0.2, a: 0.02, tipo: 'sawtooth', em: 0.05 + i * 0.03 })); vibrar(140, 255); },
    sino: () => { for (const [f, v, d] of [[110, 0.4, 3], [264, 0.2, 2.4], [331, 0.14, 2], [547, 0.1, 1.2], [882, 0.05, 0.8]]) tom({ f, v, d }); vibrar(200, 255); },
    tique: (forte) => { ruido({ f: forte ? 2400 : 1500, q: 7, d: 0.03, v: forte ? 0.3 : 0.13 }); },
    vitoria: () => { [196, 247, 294, 392, 494].forEach((f, i) => tom({ f, d: 1.6 - i * 0.12, v: 0.13, a: 0.02, tipo: 'triangle', em: 0.3 + i * 0.13 })); ruido({ f: 800, ate: 5000, q: 0.5, d: 1.8, v: 0.16, a: 0.5 }); },
    derrota: () => { [147, 139, 110, 73].forEach((f, i) => tom({ f, d: 1.4, v: 0.2, a: 0.03, tipo: 'triangle', em: i * 0.34 })); ruido({ f: 1200, ate: 200, q: 0.5, d: 0.6, v: 0.3 }); },
    reliquia: () => { [659, 988, 1319].forEach((f, i) => tom({ f, d: 0.7, v: 0.08, em: i * 0.08 })); vibrar(18, 90); },
    /** war drum under the fight: slow at first, quicker in each phase */
    pulsar(dt, fase) { pulso -= dt; if (pulso > 0) return; pulso = [2.6, 1.9, 1.3][fase]; tom({ f: 62, ate: 40, d: 0.28, v: 0.16 }); tom({ f: 58, ate: 38, d: 0.3, v: 0.1, em: 0.24 }); if (Math.random() < 0.5) ruido({ f: 3000, q: 3, d: 0.02, v: 0.05, em: Math.random() }); },
  };
  return { ...s, falar, boca, calar: () => { falas = []; falar.fim?.(); }, get voz() { return voz; }, set voz(x) { voz = x; Comum.ls.gravar('dt.voz', x); } };
})();
