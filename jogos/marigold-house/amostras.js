// Toca amostras gravadas de window.SONS (sons.js). Copiar junto de comum.js. Exige ferramentas/base/comum.js.
// Amostras.tocar('pancada', {v:0.8, tom:1, pan:0, em:0, corte:3000, var:0.06}) ; const l = Amostras.laco('chuva', {v:0.3}); l.volume(0.1, 1.5); l.tom(1.2); l.parar(1)
const Amostras = (() => {
  const bufs = {}, ultimo = {}, pref = Comum.ls.ler('oficina-sons-marigold-house', {}); let pronto = null; // pref: {nome: {o: 0..3 ou -1 (sem som), v: 0..1.5}}, escolhido no painel
  const bin = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
  /** loops: drops the silent ends the encoder adds and folds the tail over the head, so the join is not heard */
  function emendar(c, b, x) {
    const v = b.getChannelData(0), sr = b.sampleRate; let i0 = 0, i1 = v.length - 1; while (i0 < i1 && Math.abs(v[i0]) < 1e-4) i0++; while (i1 > i0 && Math.abs(v[i1]) < 1e-4) i1--; i0 += 400; i1 -= 400;
    const n = Math.floor(x * sr), tam = i1 - i0 - n; if (tam < n * 2) return b; const o = c.createBuffer(1, tam, sr), d = o.getChannelData(0); for (let i = 0; i < tam; i++) d[i] = v[i0 + i];
    for (let i = 0; i < n; i++) { const q = i / n * Math.PI / 2; d[i] = v[i0 + i] * Math.sin(q) + v[i0 + tam + i] * Math.cos(q); } return o;
  }
  function carregar() {
    const c = Comum.audio(); if (!c) return Promise.resolve();
    return pronto ||= Promise.all(Object.entries(window.SONS || {}).map(async ([n, o]) => { bufs[n] = (await Promise.all(o.b.map((x) => c.decodeAudioData(bin(x)).catch(() => null)))).filter(Boolean).map((b) => (o.laco ? emendar(c, b, b.duration > 20 ? 1.2 : Math.min(0.5, b.duration / 4)) : b)); }));
  }
  addEventListener('pointerdown', carregar, { capture: true, once: true });
  function escolher(n, passo) { const o = pref[n]?.o ?? 0; if (o < 0) return null; const v = bufs[o ? `${n}@${o}` : n] || bufs[n]; if (!v?.length) return null; if (passo != null) return v[Math.min(v.length - 1, Math.max(0, passo | 0))]; let i = Math.floor(Math.random() * v.length); if (v.length > 1 && i === ultimo[n]) i = (i + 1) % v.length; ultimo[n] = i; return v[i]; }
  function fonte(n, { v = 0.6, tom = 1, pan = 0, corte, var: va = 0.05, passo } = {}, laco) {
    const c = Comum.audio(), b = escolher(n, passo); if (!c || !b) return null;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = !!laco; s.playbackRate.value = tom * (laco || passo != null ? 1 : 1 + (Math.random() * 2 - 1) * va);
    let f = s; if (corte) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = corte; f.connect(q); f = q; }
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); f.connect(p); f = p; }
    g.gain.value = laco ? 0 : v; f.connect(g); const m = c.createGain(); m.gain.value = pref[n]?.v ?? 1; g.connect(m); m.connect(Comum.mestre); avisar({ tocou: n }); return { c, s, g };
  }
  function tocar(n, o = {}) { if (!pronto) carregar(); const x = fonte(n, o); if (!x) return; x.s.start(x.c.currentTime + (o.em || 0)); return x.s; }
  function laco(n, o = {}) {
    let x = null, vivo = true, alvo = o.v ?? 0.4, t = o.tom ?? 1;
    const ligar = () => { if (!vivo) return; x = fonte(n, { ...o, tom: t }, true); if (!x) return; x.s.start(0, /^musica/.test(n) ? 0 : Math.random() * x.s.buffer.duration); x.g.gain.setTargetAtTime(alvo, x.c.currentTime, 0.4); };
    const calar = (d) => { if (x) { x.g.gain.setTargetAtTime(0, x.c.currentTime, d / 3); x.s.stop(x.c.currentTime + d + 0.1); x = null; } };
    const eu = { volume(v, d = 0.3) { alvo = v; x?.g.gain.setTargetAtTime(v, x.c.currentTime, d / 3); }, tom(v) { t = v; x?.s.playbackRate.setTargetAtTime(v, x.c.currentTime, 0.05); }, parar(d = 0.4) { vivo = false; lacos.delete(eu); calar(d); }, trocar() { calar(0.2); ligar(); } };
    eu.n = n; eu.soa = () => vivo && alvo > 0.002 && (pref[n]?.o ?? 0) >= 0 && (pref[n]?.v ?? 1) > 0; lacos.add(eu); (carregar() || Promise.resolve()).then(ligar); return eu;
  }
  // painel de fora (moldura.html): recebe escolhas e avisa o que tocou. window.contexto = () => 'fase 3' ajuda o Pedro a comentar.
  const lugar = () => { try { return String(window.contexto?.() ?? ''); } catch { return ''; } }; // o painel nunca pode derrubar o jogo
  const avisar = (m) => { if (parent !== window) parent.postMessage({ oficina: 1, ...m, onde: lugar(), lacos: Comum.audio()?.state === 'running' ? [...new Set([...lacos].filter((l) => l.soa()).map((l) => l.n))] : [] }, '*'); }, lacos = new Set();
  addEventListener('message', (e) => { if (e.source !== parent || !e.data?.oficinaPref) return; for (const k in pref) delete pref[k]; Object.assign(pref, e.data.oficinaPref); Comum.ls.gravar('oficina-sons-marigold-house', pref); lacos.forEach((l) => l.trocar()); });
  addEventListener('load', () => avisar({ pronto: 1 })); setInterval(() => !document.hidden && avisar({}), 1500);
  return { carregar, tocar, laco, tem: (n) => !!window.SONS?.[n] };
})();
