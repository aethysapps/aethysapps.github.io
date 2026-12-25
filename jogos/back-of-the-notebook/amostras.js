// Toca amostras gravadas de window.SONS (sons.js). Copiar junto de comum.js. Exige ferramentas/base/comum.js.
// Amostras.tocar('pancada', {v:0.8, tom:1, pan:0, em:0, corte:3000, var:0.06}) ; const l = Amostras.laco('chuva', {v:0.3}); l.volume(0.1, 1.5); l.tom(1.2); l.parar(1)
const Amostras = (() => {
  let pref={}; const ganhos=new Set(); const bufs = {}, ultimo = {}; let pronto = null;
  const bin = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
  function carregar() {
    const c = Comum.audio(); if (!c) return Promise.resolve();
    return pronto ||= Promise.all(Object.entries(window.SONS || {}).map(async ([n, o]) => { bufs[n] = (await Promise.all(o.b.map((x) => c.decodeAudioData(bin(x)).catch(() => null)))).filter(Boolean); }));
  }
  addEventListener('pointerdown', carregar, { capture: true, once: true });
  function escolher(n, passo) { if(pref[n]?.o===-1)return null; const v = bufs[n]; if (!v?.length) return null; if (passo != null) return v[Math.min(v.length - 1, Math.max(0, passo | 0))]; let i = Math.floor(Math.random() * v.length); if (v.length > 1 && i === ultimo[n]) i = (i + 1) % v.length; ultimo[n] = i; return v[i]; }
  function fonte(n, { v = 0.6, tom = 1, pan = 0, corte, var: va = 0.05, passo } = {}, laco) {
    const c = Comum.audio(), b = escolher(n, passo); if (!c || !b) return null;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = !!laco; if (laco && !/^musica/.test(n) && b.duration > 4) { s.loopStart = 0.15; s.loopEnd = 0.15 + Math.floor(b.duration - 0.3); } /* rain loops: see gerador/recortes.py */ s.playbackRate.value = tom * (laco || passo != null ? 1 : 1 + (Math.random() * 2 - 1) * va);
    let f = s;
    // Realce discreto dos médios nos solos, sem alterar o andamento da gravação.
    if (n === 'musica') {
      const presenca = c.createBiquadFilter();
      presenca.type = 'peaking';
      presenca.frequency.value = 1250;
      presenca.Q.value = 0.85;
      presenca.gain.value = 1.8;
      f.connect(presenca); f = presenca;
    }
    if (corte) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = corte; f.connect(q); f = q; }
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); f.connect(p); f = p; }
    g.gain.value = laco ? 0 : v; f.connect(g); const m = c.createGain(); const padrao = {"papel":0.4,"bilhete":0.52,"apagar":0.55,"confere":0.65,"ganhou":0.62,"perdeu":0.5,"sino":0.43}; m.gain.value = pref[n]?.v ?? padrao[n] ?? 1;
    const item={m,n,padrao:padrao[n]??1}; ganhos.add(item);s.addEventListener('ended',()=>ganhos.delete(item));
    parent.postMessage({oficina:1,tocou:n},'*'); g.connect(m); m.connect(n.startsWith('musica') ? Comum.trilha : Comum.mestre); return { c, s, g };
  }
  function tocar(n, o = {}) { if (!pronto) carregar(); const x = fonte(n, o); if (!x) return; x.s.start(x.c.currentTime + (o.em || 0)); return x.s; }
  function laco(n, o = {}) {
    let x = null, vivo = true, alvo = o.v ?? 0.4, t = o.tom ?? 1;
    const ligar = () => { if (!vivo) return; x = fonte(n, { ...o, tom: t }, true); if (!x) return; x.s.start(0, /^musica/.test(n) ? 0 : Math.random() * x.s.buffer.duration); x.g.gain.setTargetAtTime(alvo, x.c.currentTime, 0.4); };
    const calar = (d) => { if (x) { x.g.gain.setTargetAtTime(0, x.c.currentTime, d / 3); x.s.stop(x.c.currentTime + d + 0.1); x = null; } };
    const eu = { volume(v, d = 0.3) { alvo = v; x?.g.gain.setTargetAtTime(v, x.c.currentTime, d / 3); }, tom(v) { t = v; x?.s.playbackRate.setTargetAtTime(v, x.c.currentTime, 0.05); }, parar(d = 0.4) { vivo = false; calar(d); } };
    (carregar() || Promise.resolve()).then(ligar); return eu;
  }
  addEventListener('message', e=>{
    if(e.source!==parent||!e.data?.oficinaPref)return;
    pref=e.data.oficinaPref;
    for(const {m,n,padrao} of ganhos)m.gain.value=pref[n]?.o===-1?0:pref[n]?.v??padrao;
  });
  addEventListener('load',()=>parent.postMessage({oficina:1,pronto:1},'*'));
  return { carregar, tocar, laco, tem: (n) => !!window.SONS?.[n] };
})();
