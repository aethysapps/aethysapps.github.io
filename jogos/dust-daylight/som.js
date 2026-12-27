// All sound is synthesised here: tools that follow the speed of the hand, objects, the world outside and a slow piano.
const Som = (() => {
  'use strict';
  let c = null, sala = null, reverb = null, musica = null, amb = null, ambFiltro = null, buf = null, marrom = null, tocando = null, gerador = 0, abertura = 0, lugar = null, passo = 0, quando = 0, densidade = 0.3, comMusica = Comum.ls.ler('musica', true);
  const ale = (a, b) => a + Math.random() * (b - a), um = (v) => v[(Math.random() * v.length) | 0];
  function iniciar() {
    if (c) return true; if (!Comum.audio()) return false; c = Comum.audio();
    const n = c.sampleRate * 3; buf = c.createBuffer(1, n, c.sampleRate); marrom = c.createBuffer(1, n, c.sampleRate);
    const a = buf.getChannelData(0), b = marrom.getChannelData(0); let u = 0;
    for (let i = 0; i < n; i++) { a[i] = Math.random() * 2 - 1; u = (u + 0.02 * a[i]) / 1.02; b[i] = u * 3.5; }
    // room tail made of decaying noise
    const l = (c.sampleRate * 2.4) | 0, r = c.createBuffer(2, l, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = r.getChannelData(k); let f = 0; for (let i = 0; i < l; i++) { const e = Math.pow(1 - i / l, 3.2); f += ((Math.random() * 2 - 1) - f) * (0.55 - 0.4 * i / l); d[i] = f * e; } }
    reverb = c.createConvolver(); reverb.buffer = r; const rv = c.createGain(); rv.gain.value = 0.55; reverb.connect(rv); rv.connect(Comum.mestre);
    sala = c.createGain(); sala.gain.value = 1; sala.connect(Comum.mestre); const env = c.createGain(); env.gain.value = 0.16; sala.connect(env); env.connect(reverb);
    musica = c.createGain(); musica.gain.value = comMusica ? 0.5 : 0; musica.connect(Comum.mestre); const em = c.createGain(); em.gain.value = 0.7; musica.connect(em); em.connect(reverb);
    ambFiltro = c.createBiquadFilter(); ambFiltro.type = 'lowpass'; ambFiltro.frequency.value = 500; amb = c.createGain(); amb.gain.value = 0; ambFiltro.connect(amb); amb.connect(Comum.mestre);
    return true;
  }
  const mudo = () => !c || Comum.mudo || c.state !== 'running';
  // ---- one-shots
  function nota({ f, d = 0.3, tipo = 'sine', v = 0.15, a = 0.003, em = 0, ate, dest }) {
    if (mudo()) return; const t = c.currentTime + em, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(dest || sala); o.start(t); o.stop(t + d + 0.03);
  }
  function sopro({ f, ate, q = 1, d = 0.1, v = 0.15, tipo = 'bandpass', a = 0.004, em = 0, dest }) {
    if (mudo()) return; const t = c.currentTime + em, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (ate) b.frequency.exponentialRampToValueAtTime(ate, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(g); g.connect(dest || sala); s.start(t, Math.random() * 2); s.stop(t + d + 0.03);
  }
  const batida = (f, v, d = 0.13, em = 0) => { const k = ale(0.95, 1.05); nota({ f: f * k * 1.5, ate: f * k, d, v, em }); sopro({ f: f * 6 * k, q: 1.4, d: 0.04, v: v * 0.6, em }); };
  const MAT = {
    madeira: (v) => { batida(150, 0.34 * v); batida(320, 0.12 * v, 0.07, 0.02); },
    metal: (v) => { const k = ale(0.96, 1.05); [523, 1307, 2210, 3380].forEach((f, i) => nota({ f: f * k, d: 0.5 / (i + 1) + 0.12, v: 0.08 * v / (i + 1) })); batida(210, 0.14 * v, 0.06); },
    louca: (v) => { const k = ale(0.95, 1.06); [1480, 2630, 4100].forEach((f, i) => nota({ f: f * k, d: 0.22 / (i + 1) + 0.06, v: 0.07 * v / (i + 1) })); batida(260, 0.12 * v, 0.05); },
    tecido: (v) => { sopro({ f: 420, ate: 180, q: 0.7, d: 0.24, v: 0.34 * v, a: 0.02 }); batida(90, 0.22 * v, 0.12); },
    folha: (v) => { for (let i = 0; i < 5; i++) sopro({ f: ale(2400, 5200), q: 1.2, d: 0.06, v: 0.07 * v, em: i * 0.035 + ale(0, 0.02) }); batida(170, 0.18 * v, 0.09); },
    papel: (v) => { for (let i = 0; i < 4; i++) sopro({ f: ale(1600, 3600), q: 0.9, d: ale(0.04, 0.09), v: 0.13 * v, em: i * 0.04 + ale(0, 0.03) }); },
    corda: (v) => { [196, 247, 294, 392].forEach((f, i) => nota({ f, tipo: 'triangle', d: 1.1, v: 0.06 * v, em: i * 0.05 })); batida(130, 0.16 * v); },
    bicho: (v) => { batida(110, 0.12 * v, 0.1); },
  };
  const S = {
    por: (m, v = 1) => (MAT[m] || MAT.madeira)(v),
    pegar: (m) => { sopro({ f: 700, ate: 1500, q: 0.8, d: 0.12, v: 0.09 }); (MAT[m] || MAT.madeira)(0.25); },
    lixo: () => { MAT.papel(1.1); if (Math.random() < 0.5) MAT.metal(0.35); },
    saco: () => { sopro({ f: 520, ate: 240, q: 0.6, d: 0.2, v: 0.3, a: 0.01 }); for (let i = 0; i < 3; i++) sopro({ f: ale(900, 2000), q: 0.8, d: 0.07, v: 0.12, em: 0.03 + i * 0.05 }); batida(85, 0.24, 0.14, 0.05); },
    folha: () => sopro({ f: ale(2600, 5000), q: 1.4, d: 0.07, v: 0.06 }),
    teia: () => { sopro({ f: 3200, ate: 900, q: 0.8, d: 0.35, v: 0.09, a: 0.03 }); nota({ f: ale(1200, 1500), d: 0.4, v: 0.02 }); },
    bolha: () => nota({ f: ale(500, 1100), ate: ale(1300, 2400), d: 0.05, v: 0.045 }),
    toque: () => { batida(420, 0.12, 0.05); },
    ferramenta: () => { batida(260, 0.16, 0.07); sopro({ f: 900, q: 0.8, d: 0.08, v: 0.08 }); },
    pagina: () => { sopro({ f: 1500, ate: 3400, q: 0.7, d: 0.26, v: 0.13, a: 0.05 }); },
    caixa: () => { sopro({ f: 2600, ate: 700, q: 1.1, d: 0.32, v: 0.24, a: 0.01 }); batida(120, 0.3, 0.12, 0.28); for (let i = 0; i < 5; i++) sopro({ f: ale(1500, 3000), q: 1, d: 0.05, v: 0.08, em: 0.32 + i * 0.05 }); },
    torcer: () => { sopro({ f: 380, ate: 1100, q: 2, d: 0.5, v: 0.18, a: 0.1 }); for (let i = 0; i < 16; i++) nota({ f: ale(420, 900), ate: ale(1000, 2000), d: 0.06, v: 0.06, em: 0.25 + i * 0.045 + ale(0, 0.04) }); sopro({ f: 900, ate: 400, q: 0.6, d: 0.5, v: 0.16, a: 0.05, em: 0.35 }); },
    luz: (on) => { batida(on ? 900 : 700, 0.12, 0.03); if (on) nota({ f: 660, d: 0.6, v: 0.03 }); },
    janela: () => { batida(180, 0.22, 0.1); sopro({ f: 500, ate: 1700, q: 2.4, d: 0.4, v: 0.1, a: 0.1, em: 0.05 }); batida(240, 0.14, 0.08, 0.42); },
    ronronar: () => { for (let i = 0; i < 26; i++) sopro({ f: 130, q: 1.6, d: 0.05, v: 0.5 * Math.sin((i + 1) / 27 * Math.PI), em: i * 0.045 }); },
    latido: () => { for (const e of [0, 0.22]) { nota({ f: 420, ate: 210, d: 0.12, tipo: 'triangle', v: 0.16, em: e }); sopro({ f: 800, ate: 400, q: 1.4, d: 0.1, v: 0.14, em: e }); } },
    ranger: () => { nota({ f: 210, ate: 290, d: 0.4, tipo: 'triangle', v: 0.03, a: 0.1 }); nota({ f: 280, ate: 200, d: 0.4, tipo: 'triangle', v: 0.03, a: 0.1, em: 0.6 }); },
    sino: () => { [880, 2210, 3600].forEach((f, i) => nota({ f, d: 1.2 / (i + 1), v: 0.05 / (i + 1) })); },
    estrela: () => [1318, 1760, 2637].forEach((f, i) => nota({ f, d: 0.7, v: 0.035, em: i * 0.06 })),
    pronto: () => { const e = escala(); [0, 2, 4, 7].forEach((g, i) => caixinha(e(g + 7), 0.13, i * 0.085)); },
    desembrulhar: () => MAT.papel(0.8),
    final: () => { const e = escala(); [0, 2, 4, 7, 9, 11, 14].forEach((g, i) => { piano(e(g), 0.16, i * 0.19); if (i > 2) caixinha(e(g + 7), 0.07, i * 0.19 + 0.05); }); sopro({ f: 300, ate: 2400, q: 0.5, d: 3.2, v: 0.06, a: 1.8 }); },
  };
  // ---- tool loops
  const FER = {
    pano: { f: 760, sobe: 900, q: 0.9, v: 0.34, tipo: 'bandpass' }, esfregao: { f: 1700, sobe: 1500, q: 0.8, v: 0.26, tipo: 'bandpass', trem: 26 }, rodo: { f: 1100, sobe: 700, q: 1.3, v: 0.1, tipo: 'bandpass', chiado: 1 },
    rolo: { f: 420, sobe: 500, q: 0.8, v: 0.42, tipo: 'bandpass', trem: 17 }, vassoura: { f: 2900, sobe: 1700, q: 0.6, v: 0.17, tipo: 'bandpass' }, espanador: { f: 3800, sobe: 600, q: 0.5, v: 0.06, tipo: 'bandpass' },
  };
  function esfregar(nome) {
    parar(); if (!iniciar() || mudo()) return; const k = FER[nome]; if (!k) return;
    const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.createGain(); s.buffer = buf; s.loop = true; b.type = k.tipo; b.Q.value = k.q; b.frequency.value = k.f; g.gain.value = 0; s.connect(b); b.connect(t); t.connect(g); g.connect(sala); s.start(0, Math.random() * 2);
    const nos = [s]; let chi = null, lfo = null;
    if (k.trem) { lfo = c.createOscillator(); lfo.type = 'triangle'; lfo.frequency.value = k.trem; const p = c.createGain(); p.gain.value = 0.45; lfo.connect(p); p.connect(t.gain); t.gain.value = 0.6; lfo.start(); nos.push(lfo); }
    if (k.chiado) { const o = c.createOscillator(), o2 = c.createOscillator(), m = c.createGain(), f = c.createBiquadFilter(), v = c.createGain(); o.type = 'triangle'; o.frequency.value = 880; o2.frequency.value = 37; m.gain.value = 60; o2.connect(m); m.connect(o.frequency); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 1.6; v.gain.value = 0; o.connect(f); f.connect(v); v.connect(sala); o.start(); o2.start(); nos.push(o, o2); chi = { o, v }; }
    tocando = { k, b, g, nos, chi, lfo, vel: 0, dir: 0 };
  }
  /** vel in painting pixels per millisecond; dir = angle, a change of direction gives the back and forth "swish" */
  function velocidade(vel, dir = 0) {
    const T = tocando; if (!T || !c) return; const n = Math.min(1, vel / 2.2), t = c.currentTime, k = T.k; T.vel = n;
    const muda = Math.cos(dir - T.dir) < 0; T.dir = dir;
    T.g.gain.setTargetAtTime(k.v * Math.pow(n, 0.7), t, 0.03); T.b.frequency.setTargetAtTime(k.f + k.sobe * n + (muda ? 260 : 0), t, 0.05);
    if (T.lfo) T.lfo.frequency.setTargetAtTime(k.trem * (0.5 + n), t, 0.08);
    if (T.chi) { T.chi.o.frequency.setTargetAtTime(620 + 620 * n + (muda ? 180 : 0) + Math.sin(t * 7) * 40, t, 0.06); T.chi.v.gain.setTargetAtTime(n > 0.12 ? 0.05 * n : 0, t, 0.05); }
  }
  function parar() { const T = tocando; tocando = null; if (!T) return; const t = c.currentTime; T.g.gain.setTargetAtTime(0, t, 0.05); T.chi?.v.gain.setTargetAtTime(0, t, 0.03); T.nos.forEach((n) => n.stop(t + 0.4)); }
  // ---- outside world
  let camas = [];
  function cama(tampa, f, v, onda) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = tampa === 'marrom' ? marrom : buf; s.loop = true; b.type = 'lowpass'; b.frequency.value = f; g.gain.value = v; s.connect(b); b.connect(g); g.connect(ambFiltro); s.start(0, Math.random() * 2); const nos = [s]; if (onda) { const o = c.createOscillator(), p = c.createGain(); o.frequency.value = onda; p.gain.value = v * 0.75; o.connect(p); p.connect(g.gain); o.start(); nos.push(o); } camas.push(...nos); }
  function ambiente(tipo) {
    if (!iniciar()) return; camas.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } }); camas = []; lugar = tipo; if (!tipo) { amb.gain.setTargetAtTime(0, c.currentTime, 0.4); return; }
    if (tipo.som === 'mar') { cama('marrom', 700, 0.32, 0.11); cama('branco', 1800, 0.02, 0.09); } else if (tipo.som === 'noite') { cama('marrom', 380, 0.16, 0.07); cama('marrom', 700, 0.09, 0.1); } else cama('marrom', 520, tipo.som === 'rua' ? 0.24 : 0.17, 0.06);
    amb.gain.setTargetAtTime(0.8, c.currentTime, 0.8);
  }
  /** 0 = closed dirty room, 1 = window open: opens the outside sound */
  function abrir(v) { abertura = v; if (c) ambFiltro.frequency.setTargetAtTime(350 + 5200 * v * v, c.currentTime, 0.7); }
  function vivo() {
    if (mudo() || !lugar) return; const v = 0.012 + 0.05 * abertura, d = ambFiltro;
    if (lugar.som === 'noite') { if (Math.random() < 0.8) { const f = ale(3900, 4500); for (let i = 0; i < 4; i++) nota({ f, d: 0.045, v: v * 0.3, em: i * 0.07, dest: d }); } return; }
    if (lugar.som === 'mar' && Math.random() < 0.18) { for (let i = 0; i < 3; i++) nota({ f: ale(1300, 1500), ate: 850, d: 0.22, tipo: 'triangle', v: v * 0.5, em: i * 0.27, dest: d }); return; }
    if (lugar.som === 'rua' && Math.random() < 0.12) { [2100, 2500].forEach((f, i) => nota({ f, d: 0.5, v: v * 0.5, em: i * 0.14, dest: d })); return; }
    if (Math.random() < 0.5) { const f = ale(2300, 3800), n = 2 + ((Math.random() * 4) | 0), e = um([0.09, 0.13, 0.17]); for (let i = 0; i < n; i++) nota({ f: f * ale(0.92, 1.1), ate: f * ale(0.8, 1.3), d: 0.08, v, em: i * e, dest: d }); }
  }
  // ---- music: slow broken chords, always inside the scale of the place, more notes as the place comes alive
  const MODOS = { lidio: [0, 2, 4, 6, 7, 9, 11], maior: [0, 2, 4, 5, 7, 9, 11], dorico: [0, 2, 3, 5, 7, 9, 10] }, ACORDES = [[0, 4, 2], [5, 2, 4], [3, 0, 4], [4, 1, 5], [0, 4, 6], [2, 5, 4], [3, 5, 1], [4, 0, 2]];
  const escala = () => { const m = MODOS[lugar?.modo || 'maior'], r = lugar?.raiz || 196; return (g) => r * Math.pow(2, Math.floor(g / 7) + m[((g % 7) + 7) % 7] / 12); };
  function piano(f, v, em = 0) {
    if (mudo()) return; const t = c.currentTime + em, g = c.createGain(), b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.setValueAtTime(Math.min(5000, f * 6), t); b.frequency.exponentialRampToValueAtTime(Math.max(200, f * 1.5), t + 1.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(v * 0.3, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2); b.connect(g); g.connect(musica);
    [[1, 1, 'triangle'], [2.001, 0.28, 'sine'], [3.003, 0.1, 'sine']].forEach(([k, a, tipo]) => { const o = c.createOscillator(), h = c.createGain(); o.type = tipo; o.frequency.value = f * k * ale(0.999, 1.001); h.gain.value = a; o.connect(h); h.connect(b); o.start(t); o.stop(t + 3.3); });
    sopro({ f: 900, q: 0.7, d: 0.03, v: v * 0.12, em, dest: musica });
  }
  const caixinha = (f, v, em = 0) => { nota({ f, d: 1.6, v, em, dest: musica }); nota({ f: f * 3.01, d: 0.35, v: v * 0.25, em, dest: musica }); };
  function compor() {
    if (mudo() || !comMusica || !lugar) return; const agora = c.currentTime; if (quando < agora) quando = agora + 0.1;
    while (quando < agora + 0.9) {
      const T = lugar.som === 'noite' ? 0.5 : 0.42, k = passo % 8, ac = ACORDES[(passo >> 3) % 8], e = escala(), em = quando - agora + ale(0, 0.018);
      if (k === 0) { piano(e(ac[0] - 7), 0.13, em); if (densidade > 0.5) piano(e(ac[0] - 3), 0.06, em + 0.02); }
      else if (Math.random() < 0.2 + densidade * 0.5) piano(e(ac[k % 3] + (k > 4 ? 7 : 0)), ale(0.05, 0.09), em);
      if (densidade > 0.55 && k % 4 === 2 && Math.random() < 0.55) caixinha(e(um([ac[0], ac[1], ac[2], ac[1] + 1]) + 14), 0.03, em);
      passo++; quando += T;
    }
  }
  function ligar() { if (!gerador) gerador = setInterval(() => { compor(); if (Math.random() < 0.13) vivo(); }, 400); }
  function desligar() { clearInterval(gerador); gerador = 0; if (c) parar(); }
  return Object.assign(S, { iniciar, esfregar, velocidade, parar, ambiente, abrir, ligar, desligar, bolhas: S.bolha, vida: (d) => { densidade = d; }, musica(v) { comMusica = v; Comum.ls.gravar('musica', v); if (c) musica.gain.setTargetAtTime(v ? 0.5 : 0, c.currentTime, 0.2); }, get comMusica() { return comMusica; } });
})();
