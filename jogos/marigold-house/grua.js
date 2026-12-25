// The fair machine in the workshop. Three tokens a day and one for each task; toys go to the shelf.
window.Telas.grua = (() => {
  'use strict';
  const $ = (s) => document.querySelector(s), { t } = Comum, d = Jogo.d, cv = $('#gruaC'), DT = Fisica.DT; let p = null, feito = false, aberto = false, laco = 0, antes = 0, acum = 0, tempo = 0, fase = null, dedo = null, mirou = false, desceu = false, mole = null, ganhou = null, batidas = 0;
  const FOFO = ['urso', 'sapo', 'polvo', 'galinha'];
  function fichas() { const n = Jogo.fichas(), e = $('#fichas'); e.textContent = n === 1 ? t('fichas1') : t('fichas', { n }); const b = $('#oBarra .placa'); if (b) b.style.opacity = n > 0 && p.estado === 'mover' ? 1 : 0.45; }
  function medir() { const W = innerWidth, H = innerHeight, deit = W > H; Cena.ajustar(W, H, deit ? { x: 20, y: 10, w: W - 230, h: H - 16 } : { x: 4, y: 64, w: W - 8, h: H - 64 - 104 }); }
  function barra() { const b = $('#oBarra'); b.replaceChildren(); const e = document.createElement('button'); e.className = 'placa'; e.textContent = t('pegar'); e.onclick = descer; b.append(e); fichas(); }
  function descer() { if (p.estado !== 'mover') return; if (Jogo.fichas() <= 0) { Som.toca('madeira', { v: 0.3 }); return Jogo.dica(t('semFichas'), 5000); } if (!p.descer()) return; desceu = true; Jogo.dica(null); GruaRegras.GARRAS.classica.forca = fase ? 3 : 0.8; d.fichas.n--; Jogo.guardar(); Som.toca('moeda', { v: 0.4 }); Comum.vibrar(16); fichas(); }
  function evento(e) {
    if (e.t === 'pegou' || e.t === 'vazio') { Som.toca('garra', { v: 0.6 }); Comum.vibrar(20); if (e.t === 'vazio') setTimeout(() => aberto && Jogo.dica(t('nada')), 700); }
    else if (e.t === 'raspou') { Som.toca('plastico', { v: 0.25, tom: 0.8 }); Comum.vibrar(8); }
    else if (e.t === 'escorregou') { Som.toca('garra', { v: 0.3, tom: 1.3 }); setTimeout(() => Som.toca('pelucia', { v: 0.6 }), 330); setTimeout(() => aberto && Jogo.dica(t('escapou')), 400); Comum.vibrar(30); }
    else if (e.t === 'entregou') { const q = e.tipo + '.' + e.cor; d.brinquedos.push(q); if (d.brinquedos.length > 60) d.brinquedos.shift(); Som.toca(FOFO.includes(e.tipo) ? 'pelucia' : 'plastico', { v: 0.7 }); Som.toca('madeira', { v: 0.5, tom: 0.7, em: 0.05 }); Som.toca('sino', { v: 0.3, em: 0.35, var: 0 }); Comum.vibrar([20, 50, 30]); ganhou = { q, t: 0 }; Jogo.dica(t('ganhou')); Vivos.atualizar('estante_b'); if (fase) { const f = fase; fase = null; Jogo.terminou(f); } Jogo.guardar(); fichas(); }
    else if (e.t === 'vez') { p.repor(); fichas(); if (Jogo.fichas() <= 0) setTimeout(() => aberto && Jogo.dica(t('semFichas'), 5000), 1500); }
  }
  function quadro(agora) {
    laco = 0; if (!aberto || document.hidden) return; const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora; tempo += dt; acum += dt; let n = 0; if (fase && !mirou && p.estado === 'mover') p.mirar(1 + Math.sin(tempo * 1.1) * 1.6, Math.sin(tempo * 0.7) * 1.2); while (acum >= DT && n++ < 7) { acum -= DT; for (const e of p.passo()) evento(e); } if (acum > DT * 4) acum = 0;
    const v = Math.hypot(p.carro.vx, p.carro.vz), anda = p.estado === 'descendo' || p.estado === 'subindo' ? 0.8 : Math.min(1, v / 4); Som.motor(anda > 0.04 ? 0.34 * anda : 0, 0.85 + anda * 0.3); Cena.quadro(p, dt, tempo); if (!mole && p.estado === 'mover') mole = 1;
    laco = requestAnimationFrame(quadro);
  }
  cv.addEventListener('pointerdown', (e) => { if (!aberto) return; dedo = { id: e.pointerId, x: e.clientX, y: e.clientY }; cv.setPointerCapture?.(e.pointerId); });
  cv.addEventListener('pointermove', (e) => { if (!dedo || dedo.id !== e.pointerId) return; const q = Cena.arrasto(e.clientX - dedo.x, e.clientY - dedo.y); dedo.x = e.clientX; dedo.y = e.clientY; mirou = true; p.mirar(p.alvo.x + q.x, p.alvo.z + q.z); });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => (dedo = null)); addEventListener('keydown', (e) => { if (!aberto || !p) return; const m = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] }[e.key]; if (m) { mirou = true; p.mirar(p.alvo.x + m[0], p.alvo.z + m[1]); } else if (e.key === ' ') { e.preventDefault(); descer(); } }); addEventListener('resize', () => aberto && medir());
  function preparar() { if (!feito) { Cena.criar(cv); feito = true; } p ||= new Feira((Math.random() * 1e9) | 0); return p; }
  return { preparar, get partida() { return p; }, descer, async abrir(id, f) { fase = f; preparar(); aberto = true; mirou = false; await new Promise(requestAnimationFrame); medir(); barra(); if (f) setTimeout(() => Jogo.dica(t('d_grua'), 0), 500); acum = 0; antes = performance.now(); if (!laco) laco = requestAnimationFrame(quadro); }, fechar() { aberto = false; cancelAnimationFrame(laco); laco = 0; Som.motor(0); }, pausar(v) { if (v) Som.motor(0); else if (aberto && !laco) { antes = performance.now(); laco = requestAnimationFrame(quadro); } } };
})();
