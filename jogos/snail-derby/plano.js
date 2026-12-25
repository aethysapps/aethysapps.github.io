// The secret plan: pick a winner (later also the last one) and drag traps onto the whole track. Every trap shows, with a ghost
// snail that really runs the rules, what it is going to do. Used by the season and by the group game.
const Plano = (() => {
  'use strict';
  const R = Regras, C = Comum, t = C.t; let E = null, vitr = [], raf = 0, ult = 0;
  const FORMA = ['', 'cansado', 'normal', 'favorito'], arq = (k) => `img/${Pista.IMG[k] || k}.webp`, $ = (s) => E.raiz.querySelector(s), todos = (s) => [...E.raiz.querySelectorAll(s)];
  /** the words under the title: what this trap does, or what it does to this very snail */
  const dica = (tipo, q, dir) => { const esp = q && !q.base ? 'd-' + tipo + '-' + R.CARACOIS[q.k] : ''; return esp && t(esp) !== esp ? t(esp) : t('d-' + tipo + (tipo === 'ventilador' && dir > 0 ? '2' : '')); };
  /** o = {raiz, cor, sub, quem, novo, aula, folha, ajuda(), pronto(plan)}; plan = {primeiro, ultimo, armadilhas} */
  function abrir(o) {
    fechar(); const cor = o.cor, n = cor.quem.length, cols = R.COLUNAS[cor.cols], larg = (cols[1] - cols[0]) * 100, ini = cols[0] * 100 - larg * 0.34; E = { ...o, n, ini, larg, p: { primeiro: null, ultimo: null, armadilhas: [] }, mao: null, ve: null };
    const linha = (q, i) => `<div class="linhap" style="--c:${Pista.COR[q.k]}"><button class="quem" data-i="${i}"><canvas class="vivo"></canvas><b>${t((q.base ? 'b' : 's') + q.k)}</b><span class="paga">${R.PAGA[q.forma] * (cor.vezes || 1)}${o.folha}</span><span class="forma f${q.forma}">${t(FORMA[q.forma])}</span></button><div class="trilha">${cols.map((_, k) => `<button class="cel" data-r="${i}" data-q="${k}" style="left:${(ini + k * larg).toFixed(2)}%;width:${larg.toFixed(2)}%" aria-label="${t('girar', { r: i + 1, t: k + 1 })}"></button>`).join('')}</div></div>`;
    o.raiz.innerHTML = `<section class="plano ${n > 4 ? 'junto' : ''}"><div class="cab"><div class="linha"><span class="sub">${o.sub}</span>${o.ajuda ? `<button class="redondo peq" id="jeitos" aria-label="${t('comoJoga')}">?</button>` : ''}</div><h2 id="per"></h2><div class="sub" id="dica"></div></div><div class="arquib"></div><div class="mapap" style="--n:${n}">${cor.quem.map(linha).join('')}<canvas id="previa"></canvas></div><div class="bandeja">${cor.mao.map((k) => `<button class="peca ${k === o.novo ? 'nova' : ''}" data-k="${k}" aria-label="${t(k)}"><img src="${arq(k)}" alt="" draggable="false"><b>${t(k)}</b></button>`).join('')}</div><div class="pe"><button class="botao" id="vai">${t(o.botao || 'valendo')}</button></div></section>`;
    vitr = todos('.vivo').map((cv, i) => ({ cv, b: Boneco.criar(Pista.idB(cor.quem[i]), i), q: cor.quem[i], pulo: 0 })); E.cv = $('#previa'); E.g = null; E.fant = null;
    todos('.quem').forEach((e) => { e.onclick = () => apostar(+e.dataset.i); }); todos('.cel').forEach((e) => { e.onclick = () => tocarCel(+e.dataset.r, +e.dataset.q); }); todos('.peca').forEach((e) => { e.onclick = () => { if (E.arrastou) { E.arrastou = false; return; } escolherPeca(e.dataset.k); }; });
    $('#jeitos')?.addEventListener('click', o.ajuda); $('#vai').onclick = () => { if (!pronto()) return; const p = E.p; const f = E.pronto; fechar(); f(p); }; E.raiz.onpointerdown = pega; if (o.novo && R.ARMADILHAS.includes(o.novo)) E.fixa = t('d-' + o.novo); pinta(); ult = performance.now(); raf = requestAnimationFrame(quadro);
  }
  function fechar() { cancelAnimationFrame(raf); raf = 0; if (E) { E.raiz.onpointerdown = null; soltaOuvintes(); document.getElementById('mao').setAttribute('hidden', ''); } E = null; vitr = []; }
  const pronto = () => E.p.primeiro != null && (!E.cor.ultimo || E.p.ultimo != null) && E.p.armadilhas.length >= Math.min(E.cor.max, E.cor.mao.length);
  // ---- bets: the first tap is the winner, the next one the last; tapping again takes it back
  function apostar(i) {
    const p = E.p; if (p.primeiro === i) p.primeiro = null; else if (p.ultimo === i) p.ultimo = null; else if (p.primeiro == null || !E.cor.ultimo) p.primeiro = i; else p.ultimo = i; explica(i); const foi = p.primeiro === i ? 1 : p.ultimo === i ? -1 : 0; vitr[i].pulo = foi > 0 ? 0.42 : 0; vitr[i].b.chute(foi ? 0.8 : 0.3); Amostras.tocar('aposta', { v: 0.6, passo: foi > 0 ? 2 : foi ? 0 : 1 }); C.vibrar(20, 120); pinta();
  }
  /** what betting on this snail means today; after a while the hint goes back to the traps */
  function explica(i) { const p = E.p, q = E.cor.quem[i], v = E.cor.vezes || 1, x = p.primeiro === i ? t('ap' + q.forma, { n: R.PAGA[q.forma] * v }) : p.ultimo === i ? t('apU', { n: R.PAGA_ULTIMO * v }) : null, e = E; E.dica = x; if (x) setTimeout(() => { if (E === e && E.dica === x) { E.dica = null; textos(); } }, 5000); }
  // ---- traps
  const achar = (r, q) => E.p.armadilhas.find((o) => o.raia === r && o.trecho === q), dirDe = (tipo, r) => (tipo === 'ventilador' ? (E.p.primeiro === r ? 1 : -1) : r + 1 >= E.n ? -1 : r + 1 === E.p.primeiro && r > 0 ? -1 : 1);
  function escolherPeca(k) { if (E.p.armadilhas.some((o) => o.tipo === k)) { E.p.armadilhas = E.p.armadilhas.filter((o) => o.tipo !== k); Amostras.tocar('tira', { v: 0.4 }); E.mao = null; } else { E.mao = E.mao === k ? null : k; Amostras.tocar('pega', { v: 0.45 }); } E.dica = E.mao ? dica(E.mao) : null; pinta(); }
  function por(tipo, r, q, dir) { const a = E.p.armadilhas.filter((o) => o.tipo !== tipo && !(o.raia === r && o.trecho === q)); if (a.length >= E.cor.max) a.shift(); const o = { tipo, raia: r, trecho: q, dir: dir || dirDe(tipo, r), dono: -1 }; a.push(o); E.p.armadilhas = a; E.mao = null; E.fixa = null; E.dica = dica(tipo, E.cor.quem[r], o.dir); Amostras.tocar('poe', { v: 0.7 }); C.vibrar(22, 130); vitr[r].b.chute(0.5); pinta(); verPrevia(r); }
  function tocarCel(r, q) {
    if (E.arrastou) { E.arrastou = false; return; } const o = achar(r, q); if (E.mao) return por(E.mao, r, q); if (!o) { E.fixa = null; E.dica = t(E.p.armadilhas.length >= E.cor.max ? 'cheio' : 'arraste'); return pinta(); }
    if (o.tipo === 'casca' || o.tipo === 'ventilador') { o.dir = -o.dir; if (o.tipo === 'casca' && (r + o.dir < 0 || r + o.dir >= E.n)) o.dir = -o.dir; else Amostras.tocar('vira', { v: 0.5 }); } E.dica = dica(o.tipo, E.cor.quem[r], o.dir); pinta(); verPrevia(r);
  }
  // ---- drag: the piece rides above the finger, snaps to the cell under it and the ghost starts right there
  let mov = null, sol = null; function soltaOuvintes() { if (mov) { removeEventListener('pointermove', mov); removeEventListener('pointerup', sol); removeEventListener('pointercancel', sol); mov = sol = null; } E?.arr?.im.remove(); if (E) E.arr = null; }
  function pega(ev) {
    const e = ev.target.closest?.('.peca,.cel'); if (!e || E.arr) return; const cel = e.classList.contains('cel'), o = cel ? achar(+e.dataset.r, +e.dataset.q) : null, tipo = cel ? o?.tipo : e.dataset.k; if (!tipo || (!cel && E.p.armadilhas.some((x) => x.tipo === tipo))) return; E.arrastou = false;
    const x0 = ev.clientX, y0 = ev.clientY, id = ev.pointerId; let arr = null; try { e.releasePointerCapture?.(id); } catch { /* mouse */ }
    mov = (m) => { if (m.pointerId !== id) return; if (!arr) { if (Math.hypot(m.clientX - x0, m.clientY - y0) < 9) return; const im = document.createElement('img'); im.src = arq(tipo); im.className = 'voando'; document.body.append(im); arr = E.arr = { im, tipo, x: x0, y: y0, dir: o?.dir }; if (o) E.p.armadilhas = E.p.armadilhas.filter((q) => q !== o); E.mao = null; Amostras.tocar('pega', { v: 0.45 }); pinta(); } mexe(arr, m); };
    sol = (m) => { if (m.pointerId !== id) return; const a = arr, alvo = a?.alvo; soltaOuvintes(); if (!a) return; E.arrastou = true; setTimeout(() => { if (E) E.arrastou = false; }, 60); if (alvo) por(tipo, alvo[0], alvo[1], alvo[0] === o?.raia ? a.dir : 0); else { E.fant = null; E.dica = null; Amostras.tocar('tira', { v: 0.4 }); pinta(); } };
    addEventListener('pointermove', mov); addEventListener('pointerup', sol); addEventListener('pointercancel', sol);
  }
  function mexe(a, m) {
    a.im.style.transform = `translate(${m.clientX - 36}px,${m.clientY - 76}px)`; const px = m.clientX, py = m.clientY - 34; let alvo = null; for (const e of todos('.cel')) { const r = e.getBoundingClientRect(); if (px >= r.left && px < r.right && py >= r.top && py < r.bottom) alvo = [+e.dataset.r, +e.dataset.q]; }
    if (String(alvo) === String(a.alvo)) return; a.alvo = alvo; todos('.cel').forEach((e) => e.classList.toggle('mira', !!alvo && +e.dataset.r === alvo[0] && +e.dataset.q === alvo[1])); if (!alvo) { E.fant = null; E.dica = null; textos(); return; }
    const dir = dirDe(a.tipo, alvo[0]); E.dica = dica(a.tipo, E.cor.quem[alvo[0]], dir); textos(); Amostras.tocar('passa', { v: 0.25, passo: alvo[1] }); verPrevia(alvo[0], [...E.p.armadilhas.filter((o) => !(o.raia === alvo[0] && o.trecho === alvo[1])), { tipo: a.tipo, raia: alvo[0], trecho: alvo[1], dir, dono: -1 }]);
  }
  // ---- drawing
  function textos() {
    const p = E.p, falta = Math.min(E.cor.max, E.cor.mao.length) - p.armadilhas.length; $('#per').textContent = t(p.primeiro == null ? 'vence' : E.cor.ultimo && p.ultimo == null ? 'ultimoP' : falta > 0 ? (E.cor.mao.length > E.cor.max ? 'plante' + Math.min(2, falta) : 'planteT') : 'planoOk');
    $('#dica').textContent = E.dica || (p.primeiro == null ? t('dicaV') : E.cor.ultimo && p.ultimo == null ? t('dicaU', { n: R.PAGA_ULTIMO * (E.cor.vezes || 1) }) : E.fixa) || (p.armadilhas.some((o) => o.tipo === 'casca' || o.tipo === 'ventilador') ? t('toqueVira') : '\u00a0');
  }
  function pinta() {
    const p = E.p; textos(); todos('.quem').forEach((e) => { const i = +e.dataset.i; e.classList.toggle('um', p.primeiro === i); e.classList.toggle('seis', p.ultimo === i); e.querySelector('.selo')?.remove(); if (p.primeiro === i || p.ultimo === i) e.insertAdjacentHTML('beforeend', `<span class="selo">${p.primeiro === i ? '★' : t('vai6')}</span>`); });
    todos('.cel').forEach((e) => { const o = achar(+e.dataset.r, +e.dataset.q); e.classList.remove('mira'); e.classList.toggle('tem', !!o); e.classList.toggle('livre', !!E.mao && !o); e.innerHTML = o ? `<img class="${o.tipo} ${o.tipo === 'ventilador' && o.dir < 0 ? 'vira' : ''}" src="${arq(o.tipo)}" alt="${t(o.tipo)}" draggable="false">` : ''; });
    todos('.peca').forEach((e) => { const k = e.dataset.k; e.classList.toggle('usada', p.armadilhas.some((o) => o.tipo === k) || E.arr?.tipo === k); e.classList.toggle('sel', E.mao === k); }); todos('.linhap').forEach((e, i) => e.classList.toggle('chama', p.primeiro == null && !!E.aula)); $('#vai').disabled = !pronto(); mao();
  }
  /** first race only: the hand shows what is missing */
  function mao() {
    const h = document.getElementById('mao'), p = E.p; if (!E.aula || E.arr || pronto()) { h.setAttribute('hidden', ''); return; } const falta = p.primeiro != null, de = $(falta ? '.peca' : '.quem'), r = de.getBoundingClientRect(); h.style.left = r.left + r.width / 2 + 'px'; h.style.top = r.top + r.height * 0.6 + 'px'; h.classList.toggle('arrasta', falta);
    if (falta) { const a = todos('.cel').find((e) => +e.dataset.r !== p.primeiro && +e.dataset.q === 1).getBoundingClientRect(); h.style.setProperty('--dx', a.left + a.width / 2 - r.left - r.width / 2 + 'px'); h.style.setProperty('--dy', a.top + a.height / 2 - r.top - r.height * 0.6 + 'px'); } h.removeAttribute('hidden');
  }
  function verPrevia(r, arm = E.p.armadilhas) { const v = R.previa(E.cor, r, r === E.p.primeiro ? arm.map(o => ({...o, protegido:0})) : arm); if (!v) { E.fant = null; return; } if (!E.bf || E.bfr !== r) { E.bf = Boneco.criar(Pista.idB(E.cor.quem[r]), 6); E.bfr = r; } E.fant = { r, q: v.quadros, i: 0, volta: 0 }; }
  function desenha(dt) {
    const cv = E.cv, k = Math.min(devicePixelRatio || 1, 2), box = cv.getBoundingClientRect(), tr = todos('.trilha').map((e) => e.getBoundingClientRect()); if (!box.width || !tr.length) return; if (cv.width !== Math.round(box.width * k) || cv.height !== Math.round(box.height * k)) { cv.width = Math.round(box.width * k); cv.height = Math.round(box.height * k); } const g = E.g ||= cv.getContext('2d'); g.restore(); g.save(); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, box.width, box.height); const f = E.fant; if (!f) return;
    const L = E.cor.L, x0 = tr[0].left - box.left, w = tr[0].width, h = tr[0].height, y0 = tr[0].top - box.top, dy = tr[1] ? tr[1].top - tr[0].top : h, PX = (p) => x0 + p / L * w, PY = (y) => y0 + y * dy + h * 0.82, U = Math.min(h * 1.05, 74);
    g.beginPath(); g.rect(x0, 0, w, box.height); g.clip();
    g.lineCap = 'round'; g.lineJoin = 'round'; for (const [cor, l] of [['rgba(40,24,10,.45)', 7], ['#fff', 3.5]]) { g.strokeStyle = cor; g.lineWidth = l; g.setLineDash([1, 9]); g.beginPath(); f.q.forEach((q, i) => { if (i % 2) return; const lx = PX(q.p) - U * 0.3, ly = PY(q.y) - (q.h === 'voa' ? U * 0.35 : 4); i ? g.lineTo(lx, ly) : g.moveTo(lx, ly); }); g.stroke(); } g.setLineDash([]);
    f.i += dt * 30 * 1.5; if (f.i >= f.q.length) { f.i = 0; f.volta++; } const q = f.q[Math.floor(f.i)], an = f.q[Math.max(0, Math.floor(f.i) - 1)], b = E.bf, v = (q.p - an.p) * 30; b.passo(dt * 1.5, Math.max(-3, Math.min(3, v)), q.h); const op = { up: 0, rot: 0 }; if (q.h === 'voa') { f.v0 ??= f.i; const z = Math.min(1, (f.i - f.v0) / 24); op.rot = -z * 6.283; op.up = Math.sin(z * Math.PI) * U * 0.4; op.meio = true; } else f.v0 = null; if (q.h === 'giro') op.sx = Math.cos(f.i * 0.4);
    const x = PX(q.p) + U * 0.1, y = PY(q.y); if (q.h === 'tunel') { g.fillStyle = '#6d4327'; g.beginPath(); g.ellipse(x - U * 0.4, y, U * 0.32, U * 0.18, 0, Math.PI, 0); g.fill(); return; } g.fillStyle = 'rgba(20,12,8,.3)'; g.beginPath(); g.ellipse(x - U * 0.5, y, U * 0.45, 4, 0, 0, 7); g.fill(); g.globalAlpha = 0.92; b.desenhar(g, x, y, U, op); g.globalAlpha = 1;
    const sinal = { dorme: 'z', cochila: 'z', sonambulo: 'z', tonto: '★', esmagado: '★', giro: '★', flexao: '!', lanche: '♥', panico: '!', casco: '!' }[q.h]; if (sinal) { g.font = `400 ${17 + 3 * Math.sin(f.i * 0.3)}px Titulo, sans-serif`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(40,24,10,.8)'; g.strokeText(sinal, x + 2, y - U * 0.62); g.fillStyle = '#ffe27a'; g.fillText(sinal, x + 2, y - U * 0.62); }
  }
  // a snail's look tells its form: the favourite shows off, the tired one nods off
  function quadro(agora) {
    if (!E) return; raf = requestAnimationFrame(quadro); const dt = Math.min(0.05, (agora - ult) / 1000 || 0.016); ult = agora;
    vitr.forEach((x, i) => { x.t = (x.t ?? i * 0.7) + dt; const f = x.q.forma, c = x.t % (f === 3 ? 3 : 4.2), h = E.p.primeiro === i ? 'festa' : f === 3 ? (c < 1.1 ? 'pose' : '') : f === 1 ? (c < 1.9 ? 'dorme' : 'cansado') : ''; x.b.passo(dt, f === 3 ? 0.55 : f === 1 ? 0 : 0.25, h); if (f === 3 && c < dt) { x.b.chute(0.4); } if (!x.b.sujo && x.ok && !(x.pulo > 0)) return; const r = x.cv, k = Math.min(devicePixelRatio || 1, 2), w = r.clientWidth, hh = r.clientHeight; if (!w || !hh) return; x.ok = 1; if (r.width !== Math.round(w * k)) { r.width = Math.round(w * k); r.height = Math.round(hh * k); }
      const g = r.getContext('2d'), a = x.b.f.alto / 420, U = Math.min(w * 0.86, hh * 0.86 / a); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, hh); let up = 0; if (x.pulo > 0) { x.pulo -= dt; up = Math.sin(Math.min(1, 1 - x.pulo / 0.42) * Math.PI) * hh * 0.12; if (x.pulo <= 0) x.b.chute(0.9); } g.fillStyle = 'rgba(0,0,0,.24)'; g.beginPath(); g.ellipse(w / 2, hh * 0.94, U * 0.46, hh * 0.05, 0, 0, 7); g.fill(); x.b.desenhar(g, w / 2 + U / 2, hh * 0.94, U, { up }); });
    desenha(dt);
  }
  return { abrir, fechar, apostar, por, get aberto() { return !!E; }, get plano() { return E?.p; } };
})();
