// Shared helpers for every prototype/app. Copied into each www/ (no app depends on another).
// Works in a browser, inside a claude.ai artifact and inside the Android shell (window.Casca).
const Comum = (() => {
  'use strict';
  const ls = {
    ler(k, padrao) { try { const v = localStorage.getItem(k); return v == null ? padrao : JSON.parse(v); } catch { return padrao; } },
    gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } },
  };
  // ---- language: textos = { pt: {...}, en: {...} }; t('chave', {n: 3}) replaces {n}
  let textos = { en: {} }, idioma = 'en';
  const idiomaDoAparelho = () => ((navigator.language || 'en').toLowerCase().startsWith('pt') ? 'pt' : 'en');
  function usarTextos(tx, chave = 'idioma') { textos = tx; idioma = ls.ler(chave, null) || idiomaDoAparelho(); if (!tx[idioma]) idioma = 'en'; document.documentElement.lang = idioma === 'pt' ? 'pt-BR' : 'en'; pintar(); }
  function trocarIdioma(id, chave = 'idioma') { idioma = id; ls.gravar(chave, id); document.documentElement.lang = id === 'pt' ? 'pt-BR' : 'en'; pintar(); }
  const t = (k, v = {}) => String(textos[idioma]?.[k] ?? textos.en?.[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? '');
  // <el data-t="chave"> and <el data-t-aria="chave">
  function pintar(raiz = document) {
    raiz.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
    raiz.querySelectorAll('[data-t-aria]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.tAria)));
  }
  // ---- sound: everything synthesised, one shared context, unlocked on first touch
  let ac = null, mestre = null, mudo = ls.ler('mudo', false);
  function audio() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ac = new AC(); mestre = ac.createGain(); mestre.gain.value = mudo ? 0 : 0.8;
      const lim = ac.createDynamicsCompressor(); mestre.connect(lim); lim.connect(ac.destination);
    }
    if (ac.state === 'suspended' && !document.hidden) ac.resume().catch(() => {});
    return ac;
  }
  addEventListener('pointerdown', () => audio(), { capture: true });
  function mutar(v) { mudo = v; ls.gravar('mudo', v); if (mestre) mestre.gain.setTargetAtTime(v ? 0 : 0.8, ac.currentTime, 0.02); }
  /** tone: {f, ate, d, tipo, v, a, em} = Hz, glide-to Hz, seconds, wave, volume, attack, start delay */
  function tom({ f = 440, ate, d = 0.15, tipo = 'sine', v = 0.2, a = 0.004, em = 0, destino } = {}) {
    const c = audio(); if (!c || mudo) return; const q = c.currentTime + em, o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, q); if (ate) o.frequency.exponentialRampToValueAtTime(Math.max(1, ate), q + d);
    g.gain.setValueAtTime(0, q); g.gain.linearRampToValueAtTime(v, q + a); g.gain.exponentialRampToValueAtTime(0.0001, q + d);
    o.connect(g); g.connect(destino || mestre); o.start(q); o.stop(q + d + 0.02);
  }
  let bufRuido = null;
  /** filtered noise: {f, ate, q, d, v, tipo, a, em}; good for wood, cloth, brush, water, dice, cards */
  function ruido({ f = 1200, ate, q = 1, d = 0.1, v = 0.2, tipo = 'bandpass', a = 0.002, em = 0 } = {}) {
    const c = audio(); if (!c || mudo) return;
    if (!bufRuido) { bufRuido = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const x = bufRuido.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const w = c.currentTime + em, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    s.buffer = bufRuido; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, w); if (ate) b.frequency.exponentialRampToValueAtTime(Math.max(20, ate), w + d);
    g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(v, w + a); g.gain.exponentialRampToValueAtTime(0.0001, w + d);
    s.connect(b); b.connect(g); g.connect(mestre); s.start(w, Math.random()); s.stop(w + d + 0.02);
  }
  const vibrar = (ms = 12, forca = 90) => { try { if (window.Casca) window.Casca.vibrar(ms, forca); else navigator.vibrate?.(ms); } catch { /* not allowed */ } };
  // ---- misc
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** seeded random (mulberry32): daily puzzles and repeatable tests */
  const sorte = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const embaralhar = (v, r = Math.random) => { const a = [...v]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hoje = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  /** canvas sized to its CSS box at device resolution (max 2.5x); aoMudar(w, h) in CSS px */
  function tela(canvas, aoMudar) {
    const g = canvas.getContext('2d');
    const medir = () => { const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2.5); if (!r.width || !r.height) return; canvas.width = Math.round(r.width * k); canvas.height = Math.round(r.height * k); g.setTransform(k, 0, 0, k, 0, 0); aoMudar?.(r.width, r.height); };
    new ResizeObserver(medir).observe(canvas); medir(); return g;
  }
  const imagem = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error('imagem ' + src)); i.src = src; });
  // Android shell calls window.pausar()/window.retomar()/window.voltar(); the browser fires visibilitychange.
  document.addEventListener('visibilitychange', () => { if (document.hidden) { ac?.suspend(); window.pausar?.(); } else { ac?.resume().catch(() => {}); window.retomar?.(); } });
  return { ls, t, usarTextos, trocarIdioma, pintar, get idioma() { return idioma; }, audio, get mestre() { audio(); return mestre; }, tom, ruido, mutar, get mudo() { return mudo; }, vibrar, calmo, sorte, embaralhar, hoje, tela, imagem };
})();
