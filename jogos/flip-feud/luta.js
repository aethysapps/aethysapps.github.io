// The fight on screen: the rules (regras.js) return events, this file plays them in order.
const Luta = (() => {
  'use strict';
  const { t } = Comum, R = Regras, tela = document.getElementById('tela'), fx = document.getElementById('fx');
  let P = null; // current fight; leaving it makes every pending animation give up
  const SAIU = new Error('saiu'), VEL = () => (Comum.calmo() ? 0.6 : 1);
  const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
  const dorme = (ms, p = P) => new Promise((ok, no) => { let r = ms, a = performance.now(); const f = () => { if (p !== P) return no(SAIU); const n = performance.now(); if (!p.parado) r -= n - a; a = n; r <= 0 ? ok() : setTimeout(f, Math.min(r, p.parado ? 150 : 60)); }; setTimeout(f, Math.min(ms, 60)); });
  const anima = (e, k, o) => e.animate(k, { fill: 'none', easing: 'ease', ...o, duration: (o.duration || 300) * VEL() }).finished.catch(() => {});
  const centro = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  const MOLA = 'cubic-bezier(.3,1.5,.5,1)', CAI = 'cubic-bezier(.5,0,.9,.4)', SAI = 'cubic-bezier(.15,.7,.3,1)';

  // ---------- drawing
  const selo = (tipo, n) => `<i class="selo s-${tipo}" data-s="${tipo}" data-n="${n || ''}">${Fig.I[tipo]}${n ? `<b>${n}</b>` : ''}</i>`;
  function painel(i) {
    const p = P, L = p.e.lados[i];
    return `<section class="lado lado${i}" data-lado="${i}"><div class="retrato"><img src="img/${p.op.retratos[i]}.webp" alt="" draggable="false"></div>
      <div class="miolo"><div class="linha1"><span class="nome">${p.op.nomes[i]}</span><span class="viradas"></span></div>
      <div class="vida"><div class="barra" style="--n:${L.max}"><i class="rastro"></i><i class="cheia"></i></div><b class="pontos">${L.vida}</b></div><div class="linha3"><div class="selos"></div>${i ? '<button class="podrival" hidden></button>' : ''}</div></div>
      <div class="ultimo"></div></section>`;
  }
  // ---------- the powers: tickets for the ones fired by hand, medals for the ones always on
  const PO = R.PODERES, pontos = (a) => `<span class="cargas">${Array.from({ length: PO[a.id].custo }, (_, k) => `<i class="${k < a.carga ? 'sim' : ''}"></i>`).join('')}</span>`;
  function faixa() {
    const L = P.e.lados[0]; if (!L.ativos.length && !L.passivos.length) return '';
    return `<div class="faixa">${L.ativos.map((a, k) => `<button class="bilhete n-${PO[a.id].naipe}" data-k="${k}">${Poderes.med(a.id)}<span class="txt"><b>${t('n_' + a.id)}</b>${pontos(a)}</span><u>${t('usarJa')}</u></button>`).join('')}${L.passivos.map((id) => `<button class="passivo" data-id="${id}" aria-label="${t('n_' + id)}">${Poderes.med(id)}</button>`).join('')}</div>`;
  }
  /** cargas: the charge shown right now (the rules may already be ahead of the animation) */
  function pintarPoderes(lado, cargas) {
    const p = P, L = p.e.lados[lado]; cargas ||= L.ativos.map((a) => a.carga);
    if (lado) { const b = p.lados[1].querySelector('.podrival'), id = L.ativos[0]?.id || L.passivos[0]; if (!id) return; const c = L.ativos.length ? cargas[0] : 0; b.hidden = false; b.className = `podrival ${L.ativos.length && c >= PO[id].custo ? 'cheio' : ''}`; b.innerHTML = Poderes.med(id) + (L.ativos.length ? pontos({ id, carga: c }) : ''); b.setAttribute('aria-label', t('n_' + id)); return; }
    tela.querySelectorAll('.bilhete').forEach((b, k) => { const a = L.ativos[k], c = cargas[k], cheio = c >= PO[a.id].custo; if (cheio && !b.classList.contains('cheio')) { anima(b, [{ transform: 'scale(1)' }, { transform: 'scale(1.09) rotate(-2deg)' }, { transform: 'none' }], { duration: 340, easing: MOLA }); if (p.visto) sopra(b, 'cheio'); } b.classList.toggle('cheio', cheio); b.querySelector('.cargas').outerHTML = pontos({ id: a.id, carga: c }); });
    p.visto = true;
  }
  /** a short tip over a ticket, once in a lifetime */
  function sopra(b, qual) {
    if (!P.op.sopro?.(qual)) return; tela.querySelectorAll('.sopro').forEach((x) => x.remove()); const id = P.e.lados[0].ativos[+b.dataset.k].id, s = el(`<div class="sopro">${Poderes.rico(t('h_' + qual, { x: `[${PO[id].naipe}]` }))}</div>`); b.append(s);
    anima(s, [{ transform: 'translateY(8px) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: MOLA }); setTimeout(() => s.remove(), 5200);
  }
  const lerPoder = (id, dono) => Poderes.explica(id, dono ? { dono: P.op.nomes[1], outro: P.op.retratos[1] } : { equipe: P.op.equipe, outro: P.op.retratos[1] });
  function tocarBilhete(b) {
    const p = P, k = +b.dataset.k, e = p.e, id = e.lados[0].ativos[k].id; if (p.parado) return; tela.querySelectorAll('.sopro').forEach((x) => x.remove());
    const f = p.ocupado || e.vez !== 0 ? (e.lados[0].ativos[k].carga < PO[id].custo ? 'carga' : 'espera') : R.falta(e, k);
    if (f === 'carga') { Som.toque(); return lerPoder(id); }
    if (f) { Som.nao(); avisar(t('falta_' + f), id, 900); b.animate([0, 1, -1, 0.5, 0].map((q) => ({ transform: `translateX(${q * 5}px)` })), { duration: 220 }); return; }
    p.quemJoga = 0; agir(R.usar(e, k), [...p.viradas]);
  }
  const lerSelo = (s) => avisar(t('s_' + s.dataset.s, { n: s.dataset.n }), s.dataset.s, 2200);
  /** the medal jumps to the middle and says its name */
  async function anuncia(v) {
    const p = P, m = centro(p.mesa), b = v.lado ? p.lados[1].querySelector('.podrival') : tela.querySelector(`.bilhete[data-k="${v.k}"]`), a = b ? centro(b) : m, n = el(`<div class="anuncio">${Poderes.med(v.id, 'gg')}<b>${t('n_' + v.id)}</b></div>`); fx.append(n);
    Som.estrela(1); Comum.vibrar(20, 160); n.style.left = m.x - n.offsetWidth / 2 + 'px'; n.style.top = m.y - n.offsetHeight / 2 + 'px'; const dx = a.x - m.x, dy = a.y - m.y;
    await anima(n, [{ transform: `translate(${dx}px,${dy}px) scale(.25)`, opacity: 1 }, { transform: 'scale(1.12) rotate(-4deg)', offset: 0.75 }, { transform: 'none' }], { duration: 380, easing: SAI }); await dorme(v.lado ? 750 : 330);
    anima(n, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 200 }).then(() => n.remove());
  }

  function montar() {
    const p = P;
    tela.className = 'luta'; tela.innerHTML = `${painel(1)}<div class="mesa"><div class="tab"></div><div class="aviso" hidden></div></div>${faixa()}${painel(0)}<button class="redondo pausar" data-t-aria="pausa">${Fig.I.pausa}</button>`;
    Comum.pintar(tela); tela.classList.toggle('frente', !!p.op.frente); tela.classList.toggle('sombra', p.e.regra === 'sombra');
    p.mesa = tela.querySelector('.mesa'); p.tab = tela.querySelector('.tab'); p.aviso = tela.querySelector('.aviso'); p.lados = [tela.querySelector('.lado0'), tela.querySelector('.lado1')]; p.dom = new Map();
    tela.querySelector('.pausar').onclick = () => { Som.toque(); Telas.pausar(); };
    p.tab.addEventListener('pointerdown', tocar);
    p.obs = new ResizeObserver(() => arrumar()); p.obs.observe(p.mesa);
    tela.querySelectorAll('.bilhete').forEach((b) => { b.onclick = () => tocarBilhete(b); }); tela.querySelectorAll('.passivo').forEach((b) => { b.onclick = () => { Som.toque(); lerPoder(b.dataset.id); }; });
    p.lados.forEach((s, i) => s.addEventListener('click', (ev) => { const q = ev.target.closest('.selo'); if (q) { Som.toque(); return lerSelo(q); } const L = p.e.lados[1], id = L.ativos[0]?.id || L.passivos[0]; if (i && id) { Som.toque(); lerPoder(id, true); } }));
    criarCartas(); arrumar(); [0, 1].forEach((i) => { pintarLado(i); pintarPoderes(i); });
  }
  function criarCartas() {
    const p = P; p.tab.innerHTML = ''; p.dom.clear();
    for (const c of p.e.cartas) {
      const d = el(`<button class="carta" aria-label="${c.pos + 1}"><i class="chao"></i><span class="corpo"><span class="verso"></span><span class="espessura"></span><span class="face"></span></span></button>`);
      d.carta = c; d.pos = c.pos; p.dom.set(c.n, d); p.tab.append(d);
      if (c.estado === 'fora') { d.foi = true; d.style.visibility = 'hidden'; } else if (c.estado === 'cima') mostrar(d, c); // a saved fight comes back as it was
    }
  }
  function mostrar(d, c) { d.querySelector('.face').innerHTML = Fig.frente(c.id, { falso: c.falso, casa: casaDe(c), comum: R.comum(P.e, c.id) }); d.classList.add('aberta'); d.querySelector('.corpo').style.transform = 'perspective(600px) rotateY(180deg)'; marcar(d, c); }
  const marcar = (d, c) => { d.dataset.bicho = c.id; if (c.falso) d.dataset.falso = 1; else delete d.dataset.falso; };
  // portrait: rows go down; landscape: the same table turned so rows become columns
  const lugar = (pos) => { const p = P, c = p.e.cols, x = pos % c, y = Math.floor(pos / c); return p.deitado ? { x: y, y: x } : { x, y }; };
  const xy = (pos) => { const g = P.geo, l = lugar(pos); return { x: l.x * (g.w + g.v), y: l.y * (g.h + g.v) }; };
  function arrumar() {
    const p = P; if (!p) return; const r = p.mesa.getBoundingClientRect(); if (!r.width) return;
    p.deitado = innerWidth > innerHeight; const C = p.deitado ? p.e.lins : p.e.cols, L = p.deitado ? p.e.cols : p.e.lins, F = 0.8;
    const lw = r.width - 12, lh = r.height - 12, v = Math.max(5, Math.min(14, lw * 0.02)); let h = Math.min((lh - v * (L - 1)) / L, (lw - v * (C - 1)) / C / F, 210); const w = Math.floor(h * F); h = Math.floor(h);
    p.geo = { w, h, v }; p.tab.style.cssText = `width:${C * w + (C - 1) * v}px;height:${L * h + (L - 1) * v}px;--w:${w}px;--h:${h}px`;
    for (const d of p.dom.values()) por(d); nevoa(p.e.nevoa);
  }
  const por = (d) => { const q = xy(d.pos); d.style.transform = `translate(${q.x}px,${q.y}px)`; };
  const na = (pos) => { for (const d of P.dom.values()) if (d.pos === pos && !d.foi) return d; };
  const selos = (L, escudo = L.escudo, dobro = L.dobro) => (escudo ? selo('escudo', escudo) : '') + (L.espelho ? selo('espelho') : '') + (L.rede ? selo('rede') : '') + (L.embalo ? selo('embalo') : '') + (L.fogo ? selo('pimenta', L.fogo) : '') + (L.cascas ? selo('banana', L.cascas > 1 ? L.cascas : '') : '') + (dobro ? selo('dobro', '×2') : '') + (L.quatro ? selo('quatro', 4) : '');
  function pintarLado(i) {
    const p = P, L = p.e.lados[i], s = p.lados[i]; if (!s) return;
    s.querySelector('.selos').innerHTML = selos(L);
    const v = p.mostrada[i]; s.querySelector('.pontos').textContent = v; s.querySelector('.cheia').style.transform = s.querySelector('.rastro').style.transform = `scaleX(${v / L.max})`; s.classList.toggle('mal', v / L.max <= 0.3);
    const u = s.querySelector('.ultimo'); if (u.dataset.id !== String(L.ultimo)) { u.dataset.id = L.ultimo; if (L.ultimo) u.dataset.bicho = L.ultimo; else delete u.dataset.bicho; u.innerHTML = L.ultimo ? Fig.cartaAberta(L.ultimo, { comum: R.comum(P.e, L.ultimo) }) : ''; if (L.ultimo) anima(u, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: MOLA }); }
  }
  function pintarVez() {
    const p = P, e = p.e; p.lados.forEach((s, i) => {
      s.classList.toggle('ativo', e.vez === i && e.fim == null);
      const n = R.limite(e); s.querySelector('.viradas').innerHTML = e.vez === i && e.fim == null ? Array.from({ length: n }, (_, k) => `<i class="${k < e.viradas ? 'foi' : ''}"></i>`).join('') : '';
    });
    p.tab.classList.toggle('gira', !!p.op.frente && e.vez === 1); p.aviso.classList.toggle('gira', !!p.op.frente && e.vez === 1);
  }
  function marcas() { for (const d of P.dom.values()) { const g = d.carta.estado !== 'fora' && d.carta.gelo != null; if (d.classList.contains('gelada') !== g) d.classList.toggle('gelada', g); trinco(d); } }
  function trinco(d) { const q = d.carta.estado === 'fora' ? null : d.carta.cadeado, x = d.querySelector('.trinco'); if (q == null) return x?.remove(); if (!x) { const n = el(`<i class="trinco">${Fig.I.cadeado2}</i>`); n.classList.add('de' + q); d.append(n); n.animate([{ transform: 'translateY(-60%) scale(1.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: CAI }); } }
  function nevoa(l) {
    const p = P; let n = p.tab.querySelector('.nevoa'); if (l == null) { if (n) { n.style.opacity = 0; } return; }
    if (!n) { n = el('<div class="nevoa"><i></i><i></i><i></i><i></i><i></i></div>'); p.tab.append(n); }
    const g = p.geo, k = l * ((p.deitado ? g.w : g.h) + g.v), c = p.e.cols; n.classList.toggle('empe', p.deitado); n.style.opacity = 1;
    n.style.width = (p.deitado ? g.w : c * (g.w + g.v) - g.v) + 'px'; n.style.height = (p.deitado ? c * (g.h + g.v) - g.v : g.h) + 'px'; n.style.transform = p.deitado ? `translate(${k}px,0)` : `translate(0,${k}px)`;
  }
  async function avisar(txt, icone, ms = 1100) {
    const p = P, a = p.aviso; clearTimeout(p.someAviso); a.innerHTML = `<div>${icone ? Fig.I[icone] || '' : ''}<span>${txt}</span></div>`; a.hidden = false;
    anima(a.firstChild, [{ transform: 'scale(.6) rotate(-5deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: MOLA });
    if (ms) { p.someAviso = setTimeout(() => { a.hidden = true; }, ms + 260); }
  }
  const calarAviso = () => { clearTimeout(P.someAviso); P.aviso.hidden = true; };

  // ---------- the flip: press, lift, turn with a visible edge, land with weight
  function virarCarta(d, abrir, { rapido = 1, info } = {}) {
    if (abrir) { const c = info || d.carta; d.querySelector('.face').innerHTML = Fig.frente(c.id, { falso: c.falso, casa: casaDe(c), comum: R.comum(P.e, c.id) }); marcar(d, c); }
    else delete d.dataset.bicho;
    const b = d.querySelector('.corpo'), s = d.querySelector('.chao'), de = abrir ? 0 : 180, ate = abrir ? 180 : 360, z = P.geo.h, dur = (abrir ? 430 : 330) * rapido, giro = (Math.random() * 5 - 2.5).toFixed(1);
    const T = (ry, y, k, rz = 0) => `perspective(${z * 6}px) translateY(${(-y * z).toFixed(1)}px) scale(${k}) rotateZ(${rz}deg) rotateY(${ry}deg)`;
    d.classList.toggle('aberta', abrir); d.style.zIndex = 5; b.style.transform = T(abrir ? 180 : 0, 0, 1); (abrir ? Som.vira : () => {})();
    s.animate([{ transform: 'none', opacity: 0.55 }, { transform: 'translate(7%,16%) scale(1.02)', opacity: 0.3, offset: 0.45 }, { transform: 'none', opacity: 0.55 }], { duration: dur * VEL(), easing: 'ease-in-out' });
    setTimeout(() => { if (P) abrir ? Som.assenta() : Som.fecha(); }, dur * 0.78 * VEL());
    return anima(b, [
      { transform: T(de, 0, 1), easing: 'ease-out' }, { transform: T(de + 6, -0.01, 0.95), offset: 0.12, easing: 'cubic-bezier(.4,0,.6,1)' },
      { transform: T(de + 96, 0.15, 1.13, giro), offset: 0.48, easing: 'cubic-bezier(.35,0,.8,.7)' }, { transform: T(ate, 0, 0.965), offset: 0.8, easing: 'ease-out' }, { transform: T(ate, 0.012, 1.012), offset: 0.9 }, { transform: T(ate, 0, 1) }], { duration: dur }).then(() => { d.style.zIndex = ''; if (!abrir) d.querySelector('.face').innerHTML = ''; });
  }
  const casaDe = (c) => { if (c.falso) return null; const e = P.e, i = e.lados.findIndex((l) => l.equipe.includes(c.id)); return i < 0 ? null : i; };

  // ---------- effects over everything
  const por2 = (n, x, y, w, h = w) => { n.style.cssText += `;left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px`; fx.append(n); return n; };
  function papelada(x, y, n = 12, forca = 1, cores = ['#d8321f', '#f3b62c', '#1d7f86', '#fbeccb']) {
    if (Comum.calmo()) n = Math.min(4, n);
    for (let i = 0; i < n; i++) { const s = el('<i class="pedaco"></i>'), a = Math.random() * 6.28, r = (50 + Math.random() * 110) * forca, w = 6 + Math.random() * 9; s.style.background = cores[i % cores.length]; por2(s, x, y, w, w * (0.5 + Math.random())); s.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 30 * forca}px) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: 0.55, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * r * 1.15}px,${Math.sin(a) * r + 90 * forca}px) rotate(${Math.random() * 900}deg)`, opacity: 0 }], { duration: 800 + Math.random() * 400, easing: SAI }).onfinish = () => s.remove(); }
  }
  function estouro(x, y, w, cor) { const s = el(`<i class="estouro" style="color:${cor}">${Fig.I.golpe}</i>`); por2(s, x, y, w); s.animate([{ transform: 'scale(.2) rotate(-20deg)', opacity: 1 }, { transform: 'scale(1.05) rotate(6deg)', opacity: 1, offset: 0.35 }, { transform: 'scale(1.2) rotate(10deg)', opacity: 0 }], { duration: 480, easing: SAI }).onfinish = () => s.remove(); }
  function numero(i, txt, classe) { const p = P, c = centro(p.lados[i].querySelector('.pontos')), s = el(`<b class="numero ${classe}">${txt}</b>`); por2(s, c.x, c.y, 110, 60); const g = p.op.frente && i === 1 ? ' rotate(180deg)' : '', d = i === 1 && !p.deitado ? 1 : -1; s.animate([{ transform: `scale(.3)${g}`, opacity: 0 }, { transform: `translateY(${18 * d}px) scale(1.25)${g}`, opacity: 1, offset: 0.2 }, { transform: `translateY(${36 * d}px) scale(1)${g}`, opacity: 1, offset: 0.7 }, { transform: `translateY(${52 * d}px) scale(.9)${g}`, opacity: 0 }], { duration: 1050, easing: 'ease-out' }).onfinish = () => s.remove(); }
  function voa(html, classe, a, b, w, { duration = 420, arco = 50, easing = 'ease-in', de = 0.5, ate = 1, gira = 0 } = {}) {
    const n = el(`<i class="${classe}">${html}</i>`); por2(n, a.x, a.y, w); const dx = b.x - a.x, dy = b.y - a.y;
    return anima(n, [{ transform: `scale(${de})` }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - arco}px) scale(${(de + ate) / 2 + 0.25}) rotate(${gira / 2}deg)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) scale(${ate}) rotate(${gira}deg)` }], { duration, easing }).then(() => n.remove());
  }
  const alvoLado = (i) => centro(P.lados[i].querySelector('.retrato'));

  // the pair claps together, the monster jumps out of the paper
  async function fazPar(v) {
    const p = P, ds = v.pos.map(na), m = centro(p.mesa), g = p.geo; ds.forEach((d) => { d.style.zIndex = 9; }); Som.par(p.seguidos++);
    await dorme(140); const n = ds.length;
    await Promise.all(ds.map((d, i) => { const c = centro(d), k = (i - (n - 1) / 2), q = xy(d.pos), dx = m.x - c.x + k * g.w * 1.12, dy = m.y - c.y; d.vai = { q, dx, dy }; return anima(d, [{ transform: `translate(${q.x}px,${q.y}px)` }, { transform: `translate(${q.x + dx}px,${q.y + dy}px) scale(1.22) rotate(${k * 7}deg)` }], { duration: 300, easing: SAI, fill: 'forwards' }); }));
    await Promise.all(ds.map((d, i) => { const { q, dx, dy } = d.vai, k = i - (n - 1) / 2; return anima(d, [{ transform: `translate(${q.x + dx}px,${q.y + dy}px) scale(1.22) rotate(${k * 7}deg)` }, { transform: `translate(${q.x + dx - k * g.w * 1.12}px,${q.y + dy}px) scale(1.15)` }], { duration: 110, easing: CAI, fill: 'forwards' }); }));
    ds.forEach((d) => { d.foi = true; d.style.visibility = 'hidden'; }); papelada(m.x, m.y, 14, 1); estouro(m.x, m.y, g.h * 2, '#f3b62c');
    const w = Math.min(250, g.h * 1.75), mo = el(`<i class="monstro">${Fig.img(v.id)}<b class="forca">${Fig.I.golpe}<span>${v.dano}</span></b>${v.falso ? `<u class="bigode">${Fig.I.bigode}</u>` : ''}${v.dobrou ? '<b class="vezes">×2</b>' : ''}</i>`); por2(mo, m.x, m.y, w); p.monstro = mo; p.mo = { ...m, w };
    const gi = p.op.frente && v.lado === 1 ? 180 : 0; mo.gi = gi;
    await anima(mo, [{ transform: `rotate(${gi}deg) scale(.4,.3)` }, { transform: `rotate(${gi}deg) translateY(-14%) scale(.96,1.14)`, offset: 0.5 }, { transform: `rotate(${gi}deg) scale(1.08,.92)`, offset: 0.75 }, { transform: `rotate(${gi}deg)` }], { duration: 380, easing: 'ease-out' });
  }
  async function ataque(v, mo, m) {
    if (v.reflexo) { // the mirror throws it back
      const b = alvoLado(1 - v.lado), k = P.geo.h; Som.salto(); await anima(mo, [{ transform: 'none' }, { transform: `translate(${b.x - m.x}px,${b.y - m.y}px) scale(.7)` }], { duration: 380, easing: CAI, fill: 'forwards' });
      Som.bloqueio(); const x = el(`<i class="espelhao">${Fig.I.espelho}</i>`); por2(x, b.x, b.y, 110); x.animate([{ transform: 'scale(.6)', opacity: 1 }, { transform: 'scale(1.25) rotate(8deg)', opacity: 1, offset: 0.6 }, { transform: 'scale(1.4)', opacity: 0 }], { duration: 620 }).onfinish = () => x.remove(); pintarLado(1 - v.lado);
      await dorme(120); mo.style.left = b.x - mo.offsetWidth / 2 + 'px'; mo.style.top = b.y - mo.offsetHeight / 2 + 'px'; mo.getAnimations().forEach((q) => q.cancel()); m = b;
    }
    const p = P, a = alvoLado(v.lado), dx = a.x - m.x, dy = a.y - m.y, g = `rotate(${mo.gi || 0}deg)`; Som.salto();
    await anima(mo, [{ transform: g }, { transform: `translate(${-dx * 0.09}px,${-dy * 0.09}px) ${g} scale(1.1,.86)`, offset: 0.35, easing: CAI }, { transform: `translate(${dx}px,${dy}px) ${g} scale(.62)` }], { duration: 430, fill: 'forwards' });
    atinge(v); await anima(mo, [{ transform: `translate(${dx}px,${dy}px) ${g} scale(.62)`, opacity: 1 }, { transform: `translate(${dx * 0.55}px,${dy * 0.55}px) ${g} scale(.75) rotate(-14deg)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx * 0.4}px,${dy * 0.4}px) ${g} scale(.3) rotate(-40deg)`, opacity: 0 }], { duration: 460, easing: SAI, fill: 'forwards' }); mo.remove();
  }
  function atinge(v) {
    const p = P, a = alvoLado(v.lado), s = p.lados[v.lado], L = p.e.lados[v.lado]; if (v.bloq) { Som.bloqueio(); numero(v.lado, `${v.bloq}`, 'bloq'); const e = el(`<i class="placa">${Fig.I.escudo}</i>`); por2(e, a.x, a.y, 90); e.animate([{ transform: 'scale(.6)', opacity: 0.9 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 420 }).onfinish = () => e.remove(); }
    p.mostrada[v.lado] = v.vida;
    if (v.dano) { Som.golpe(v.dano); if (v.bloq) setTimeout(() => P === p && numero(v.lado, '-' + v.dano, 'dor'), 260); else numero(v.lado, '-' + v.dano, 'dor'); estouro(a.x, a.y, 150 + v.dano * 9, '#d8321f'); papelada(a.x, a.y, 5 + v.dano, 0.8); }
    const k = Math.min(14, 3 + v.dano * 1.4); s.animate([0, 1, -0.8, 0.5, -0.25, 0].map((q) => ({ transform: `translate(${q * k}px,${q * k * 0.4}px) rotate(${q * 0.8}deg)` })), { duration: 380 });
    if (v.dano >= 5 && !Comum.calmo()) p.mesa.animate([0, 1, -1, 0.5, 0].map((q) => ({ transform: `translate(${-q * 4}px,${q * 5}px)` })), { duration: 280 });
    const b = s.querySelector('.selos'); b.innerHTML = selos(L, v.escudo, L.dobro && v.causa !== 'par');
    s.querySelector('.pontos').textContent = v.vida; const f = `scaleX(${v.vida / L.max})`; s.querySelector('.cheia').style.transform = f; setTimeout(() => { s.querySelector('.rastro').style.transform = f; }, 350); s.classList.toggle('mal', v.vida / L.max <= 0.3);
  }
  async function mover(v) {
    const p = P, ds = v.mapa.map(([de, para]) => [na(de), para]).filter(([d]) => d), dur = { misturar: 950, troca: 640, carrossel: 620, ponta: 1000 }[v.modo];
    if (v.modo === 'ponta' && !Comum.calmo()) { Som.desliza(); await anima(p.tab, [{ transform: 'none' }, { transform: 'rotate(90deg) scale(.7)', offset: 0.5 }, { transform: 'rotate(180deg)' }], { duration: dur, easing: 'cubic-bezier(.6,0,.3,1)' }); ds.forEach(([d, q]) => { d.pos = q; por(d); }); Som.assenta(); return; }
    const z = p.geo.h; if (v.modo !== 'carrossel') ds.forEach(([d], i) => { d.style.zIndex = 6 + i; }); Som.desliza();
    if (v.modo === 'misturar') setTimeout(() => P === p && Som.desliza(), 350);
    await Promise.all(ds.map(([d, q], i) => { const a = xy(d.pos), b = xy(q), alto = v.modo === 'carrossel' ? 0 : 1, nx = -(b.y - a.y) * 0.22, ny = (b.x - a.x) * 0.22, sinal = i % 2 ? 1 : -1; d.pos = q; por(d);
      if (!alto) return anima(d, [{ transform: `translate(${a.x}px,${a.y}px)` }, { transform: `translate(${b.x}px,${b.y}px)` }], { duration: dur, easing: 'cubic-bezier(.5,0,.3,1)' });
      return anima(d, [{ transform: `translate(${a.x}px,${a.y}px)`, easing: 'ease-out' }, { transform: `translate(${a.x}px,${a.y - z * 0.1}px) scale(1.12)`, offset: 0.18, easing: 'ease-in-out' }, { transform: `translate(${(a.x + b.x) / 2 + nx * sinal}px,${(a.y + b.y) / 2 + ny * sinal}px) scale(1.14)`, offset: 0.5, easing: 'ease-in-out' }, { transform: `translate(${b.x}px,${b.y - z * 0.1}px) scale(1.12)`, offset: 0.84, easing: 'ease-in' }, { transform: `translate(${b.x}px,${b.y}px)` }], { duration: dur }); }));
    ds.forEach(([d]) => { d.style.zIndex = ''; }); if (v.modo !== 'carrossel') Som.assenta();
  }
  async function dar() {
    const p = P, ds = [...p.dom.values()], g = p.geo; Som.distribui(ds.length); const o = { x: p.tab.clientWidth / 2 - g.w / 2, y: p.tab.clientHeight / 2 - g.h / 2 };
    ds.forEach((d, i) => { const q = xy(d.pos); d.animate([{ transform: `translate(${o.x}px,${o.y}px) rotate(${i * 7 % 40 - 20}deg) scale(.5)`, opacity: 0 }, { transform: `translate(${o.x + (q.x - o.x) * 0.2}px,${o.y + (q.y - o.y) * 0.2}px) rotate(${i * 7 % 40 - 20}deg) scale(1.1)`, opacity: 1, offset: 0.2 }, { transform: `translate(${q.x}px,${q.y}px)`, opacity: 1 }], { duration: 380, delay: i * 45, easing: SAI, fill: 'backwards' }); });
    await dorme(ds.length * 45 + 380);
  }
  async function mostraBombas(pos) { const ds = pos.map(na).filter(Boolean); Som.armou(); ds.forEach((d) => { const b = el(`<i class="bombinha">${Fig.I.bomba}</i>`); d.append(b); b.animate([{ transform: 'translateY(-60%) scale(1.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: CAI }); }); await dorme(1500); ds.forEach((d) => { const b = d.querySelector('.bombinha'); if (b) anima(b, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.2)', opacity: 0 }], { duration: 300 }).then(() => b.remove()); }); await dorme(300); }
  const simbolo = (id, i, w = 64) => voa(Fig.I[id], 'token t-' + id, P.mo || centro(P.mesa), alvoLado(i), w, { duration: 480, ate: 0.8 });

  // ---------- event player
  async function tocarEvento(v, evs, k) {
    const p = P;
    switch (v.t) {
      case 'vira': if (v.magica) { const d = na(v.pos); estouro(centro(d).x, centro(d).y, p.geo.h * 1.4, '#f3b62c'); await virarCarta(d, true); } return;
      case 'par': pintarVez(); await fazPar(v); return;
      case 'dano': if ((v.causa === 'par' || v.causa === 'bis') && p.monstro) { const m = p.monstro; p.monstro = null; await ataque(v, m, p.mo); } else if (v.causa === 'roubo') return; else { atinge(v); await dorme(520); } pintarLado(v.lado); return;
      case 'escudo': case 'cura': case 'quatro': case 'dobro': { Som[v.t](); await simbolo(v.t, v.lado); if (v.t === 'cura') { p.mostrada[v.lado] = v.vida; if (v.n) numero(v.lado, '+' + v.n, 'bom'); } const s = p.lados[v.lado]; s.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 240 }); pintarLado(v.lado); await dorme(160); return; }
      case 'roubo': { Som.rouba(); const u = p.lados[1 - v.lado].querySelector('.ultimo'), m = centro(p.mesa), w = p.geo.h * 1.3; pintarLado(1 - v.lado); await voa(Fig.img(v.id), 'monstro', centro(u), m, w, { duration: 420, de: 0.35, easing: SAI }); const mo = el(`<i class="monstro">${Fig.img(v.id)}</i>`); por2(mo, m.x, m.y, w); await ataque(evs[k + 1], mo, m); pintarLado(1 - v.lado); return; }
      case 'nadaRoubar': avisar(t('nadaRoubar'), 'roubar', 700); await dorme(600); return;
      case 'usou': pintarPoderes(v.lado); await anuncia(v); return;
      case 'bis': { const m = centro(p.mesa), w = Math.min(250, p.geo.h * 1.75), mo = el(`<i class="monstro">${Fig.img(v.id)}<b class="forca">${Fig.I.golpe}<span>${v.dano}</span></b></i>`); por2(mo, m.x, m.y, w); p.monstro = mo; p.mo = { ...m, w }; Som.par(p.seguidos); papelada(m.x, m.y, 10, 1); await anima(mo, [{ transform: 'scale(.3)' }, { transform: 'scale(1.08,.94)', offset: 0.7 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); return; }
      case 'carga': { const b = v.lado ? p.lados[1].querySelector('.podrival') : tela.querySelector('.bilhete'); if (v.naipe && b) await voa(Fig.I[v.naipe], 'token n-' + v.naipe, p.mo || centro(p.mesa), centro(b), 44, { duration: 360, ate: 0.6 }); pintarPoderes(v.lado, v.cargas); return; }
      case 'passiva': { const b = v.lado ? p.lados[1].querySelector('.podrival') : tela.querySelector(`.passivo[data-id="${v.id}"]`); if (!b) return; Som.quatro(); const c = centro(b); estouro(c.x, c.y, 110, '#f3b62c'); await anima(b, [{ transform: 'none' }, { transform: 'scale(1.45) rotate(-10deg)' }, { transform: 'scale(1.2) rotate(6deg)' }, { transform: 'none' }], { duration: 420 }); return; }
      case 'fogo': await simbolo('pimenta', v.lado, 54); pintarLado(v.lado); return;
      case 'casca': await simbolo('banana', v.lado, 54); pintarLado(v.lado); return;
      case 'arde': { const a = alvoLado(v.lado), n = el(`<i class="queima">${Fig.I.pimenta}</i>`); por2(n, a.x, a.y, 70); n.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: 0.4 }, { transform: 'translateY(-26px) scale(.8)', opacity: 0 }], { duration: 620 }).onfinish = () => n.remove(); await dorme(220); return; }
      case 'escorrega': { avisar(t('escorregou'), 'banana', 700); Som.rouba(); const r = p.lados[v.lado].querySelector('.retrato img'); await anima(r, [{ transform: 'none' }, { transform: 'translateY(-10%) rotate(-24deg)' }, { transform: 'translateY(30%) rotate(-80deg)' }, { transform: 'none' }], { duration: 640 }); return; }
      case 'espelho': case 'rede': Som.escudo(); await simbolo(v.t, v.lado); pintarLado(v.lado); return;
      case 'salvou': pintarLado(v.lado); avisar(p.humano(v.lado) ? t('salvou') : t('salvouR', { n: p.op.nomes[v.lado] }), 'rede', 1100); Som.escudo(); await dorme(650); return;
      case 'marcou': na(v.pos).classList.add('marcada'); return;
      case 'trancou': p.tab.querySelectorAll('.marcada').forEach((d) => d.classList.remove('marcada')); Som.gelo(); marcas(); await dorme(420); return;
      case 'destranca': marcas(); return;
      case 'relance': { p.tab.querySelectorAll('.marcada').forEach((d) => d.classList.remove('marcada')); const ds = v.cartas.map((c) => na(c.pos)); Som.espiar();
        if (p.humano(v.lado)) { await Promise.all(v.cartas.map((c, i) => dorme(i * 90).then(() => virarCarta(ds[i], true, { info: c })))); await dorme(1400); await Promise.all(ds.map((d, i) => dorme(i * 50).then(() => virarCarta(d, false, { rapido: 0.85 })))); return; }
        const os = ds.map((d) => { const n = el(`<i class="espia">${Fig.I.espiar}</i>`); d.append(n); d.classList.add('mirada'); return n; }); await dorme(900); os.forEach((n) => n.remove()); ds.forEach((d) => d.classList.remove('mirada')); return; }
      case 'mordida': Som.rouba(); v.pos.map(na).forEach((d) => d.animate([0, 1, -1, 1, 0].map((q) => ({ transform: `${d.style.transform} rotate(${q * 7}deg)` })), { duration: 300 })); await dorme(300); return;
      case 'bum': { const c = centro(na(v.pos)); Som.bum(); estouro(c.x, c.y, p.geo.h * 2.4, '#f08a1c'); estouro(c.x, c.y, p.geo.h * 1.5, '#fbeccb'); papelada(c.x, c.y, 16, 1.2, ['#2a1a17', '#f08a1c', '#f3b62c']); p.mesa.animate([0, 1, -1, 0.6, -0.3, 0].map((q) => ({ transform: `translate(${q * 7}px,${-q * 6}px)` })), { duration: 380 }); await dorme(260); return; }
      case 'fecha': await dorme(v.errou ? (p.humano(p.quem) ? 850 : 1150) : 500); await Promise.all(v.pos.map((q, i) => dorme(i * 60).then(() => virarCarta(na(q), false)))); return;
      case 'mover': await mover(v); return;
      case 'espiada': Som.espiar(); await Promise.all(v.cartas.map((c, i) => dorme(i * 90).then(() => virarCarta(na(c.pos), true, { info: c })))); await dorme(p.humano(p.quem) ? 1500 : 1300); await Promise.all(v.cartas.map((c, i) => dorme(i * 50).then(() => virarCarta(na(c.pos), false, { rapido: 0.85 })))); return;
      case 'gelou': Som.gelo(); marcasEm(v.pos, true); if (p.e.regra === 'frio' && p.op.entrada && !p.dito) { p.dito = true; avisar(t('ultimaGela'), 'gelo', 1200); } await dorme(380); return;
      case 'descongela': marcasEm([v.pos], false); return;
      case 'degelo': p.dom.forEach((d) => d.classList.remove('gelada')); return;
      case 'armou': await mostraBombas([v.pos]); return;
      case 'fogos': await mostraBombas(v.pos); return;
      case 'nevoa': nevoa(v.linha); if (v.linha != null) { Som.desliza(); await dorme(380); } return;
      case 'mesa': avisar(t('cartasNovas'), null, 900); criarCartas(); arrumar(); await dar(); for (const x of v.extra || []) await tocarEvento(x, [], 0); return;
      case 'regra': tela.classList.toggle('sombra', v.regra === 'sombra'); Som.regra(); avisar(t('m_' + v.regra), null, 1300); await dorme(1500); return;
      case 'tempo': avisar(t('errouTempo'), null, 700); Som.nao(); await dorme(300); return;
      case 'denovo': pintarLado(v.lado); pintarVez(); if (v.limite === 4) { avisar(t('vire4'), 'quatro', 800); } return;
      case 'vez': p.seguidos = 0; [0, 1].forEach(pintarLado); marcas(); pintarVez(); Som.vez(v.lado); if (v.limite === 4) avisar(t('vire4'), 'quatro', 800); await dorme(160); return;
      case 'alvo': return;
      case 'fim': pintarVez(); return;
    }
  }
  Fig.I.cadeado2 = Fig.I.cadeado;
  const marcasEm = (pos, sim) => pos.map(na).filter(Boolean).forEach((d) => d.classList.toggle('gelada', sim));

  async function agir(evs, espera = []) {
    const p = P; p.ocupado = true; p.quem = p.quemJoga; relogioPara(); p.ia?.assistir(evs, p.e); guardar();
    try {
      await Promise.all(espera); if (p !== P) return;
      for (let k = 0; k < evs.length; k++) { await tocarEvento(evs[k], evs, k); if (p !== P) return; }
      p.ocupado = false; proximo();
    } catch (x) { if (x !== SAIU) throw x; }
  }
  function proximo() {
    const p = P, e = p.e; p.quemJoga = e.vez; pintarVez(); marcas();
    if (e.fim != null) { p.ocupado = true; const op = p.op; dorme(500).then(() => op.aoFim(e.fim, e)).catch(() => {}); return; }
    if (e.alvo) { if (!e.alvo.marcadas?.length && (p.humano(e.vez) || !e.alvo.marcadas)) avisar(t('a_' + e.alvo.tipo), e.alvo.tipo, 0); p.tab.classList.add('escolher'); p.tab.dataset.alvo = e.alvo.tipo; } else { p.tab.classList.remove('escolher'); if (p.temAlvo) calarAviso(); } p.temAlvo = !!e.alvo;
    if (!p.humano(e.vez)) return pensar(); relogio();
  }
  async function pensar() {
    const p = P, e = p.e; p.ocupado = true;
    try {
      if (e.alvo) { await dorme(e.alvo.marcadas ? 220 : 750); const pos = p.ia.mirar(e, R), d = na(pos); await espreita(d, 260); calarAviso(); p.tab.classList.remove('escolher'); p.temAlvo = false; return agir(R.escolher(e, pos)); }
      const u = p.ia.usar(e, R); if (u >= 0) { await dorme(450); return agir(R.usar(e, u), [...p.viradas]); }
      await dorme(e.viradas ? 260 : 420); const j = p.ia.jogar(e, R);
      if (j.duvida > 0.45 && Math.random() < 0.4) { const o = R.viraveis(e).filter((c) => c.pos !== j.pos); if (o.length) await espreita(na(o[Math.floor(Math.random() * o.length)].pos), 240 + j.duvida * 260); }
      await dorme(90 + j.duvida * 380 * Math.random()); fazVirar(j.pos);
    } catch (x) { if (x !== SAIU) throw x; }
  }
  // the rival's hand hovers over a card before making up its mind
  async function espreita(d, ms) { d.classList.add('mirada'); await dorme(ms); d.classList.remove('mirada'); await dorme(110); }
  function fazVirar(pos) {
    const p = P, d = na(pos), quem = p.e.vez, evs = R.virar(p.e, pos); if (!evs.length) return; p.quemJoga = quem;
    d.classList.remove('gelada'); const v = virarCarta(d, true); p.viradas.push(v); v.then(() => { p.viradas = p.viradas.filter((x) => x !== v); });
    const c = d.carta, nova = !c.falso && p.op.nova?.(c.id, R.cartaDe(p.e, c.id).poder); // first time this power shows up: it acts itself out over the card
    if (nova) v.then(() => { if (P === p) { const m = centro(d); Demo.mostrar(R.cartaDe(p.e, c.id).poder, { x: m.x, y: m.y, h: m.h }, p.op.retratos[quem], p.op.retratos[1 - quem]); } });
    if (evs.length === 1 && p.humano(quem)) { p.ia?.assistir(evs, p.e); guardar(); pintarViradas(); relogio(); return; } // second card may be tapped right away
    pintarViradas(); agir(evs, nova && !p.humano(quem) ? [v.then(() => dorme(1500, p))] : [...p.viradas]);
  }
  // the fight is written down after every move, so closing the app loses nothing
  function guardar() { const p = P; if (p.op.meta && !p.op.meta.ensaio) Comum.ls.gravar('ff-luta', { meta: p.op.meta, e: R.guardar(p.e), ia: p.ia?.exportar() }); }
  function pintarViradas() { const p = P, v = p.lados[p.quemJoga].querySelectorAll('.viradas i'); let n = [...v].filter((i) => i.className === 'foi').length; if (v[n]) v[n].className = 'foi'; }
  function tocar(ev) {
    const p = P, d = ev.target.closest('.carta'); if (!p || !d || p.ocupado || p.parado || d.foi || d.dataset.bicho) return; ev.preventDefault(); const e = p.e; if (!p.humano(e.vez)) return;
    if (e.alvo) { if (!R.podeEscolher(e, d.pos)) return nega(d); Som.toque(); calarAviso(); p.tab.classList.remove('escolher'); p.temAlvo = false; p.quemJoga = e.vez; agir(R.escolher(e, d.pos)); return; }
    if (!R.podeVirar(e, d.pos)) { if (d.carta.estado === 'baixo' && !d.dataset.bicho) nega(d); return; }
    calarAviso(); Som.pega(); fazVirar(d.pos);
  }
  function nega(d) { Som.nao(); d.querySelector('.corpo').animate([0, 1, -1, 0.5, 0].map((q) => ({ transform: `translateX(${q * 5}%)` })), { duration: 220 }); }
  // ---------- the toad's clock
  function relogioPara() { const p = P; clearInterval(p.tic); p.lados.forEach((s) => s.querySelector('.pavio')?.remove()); }
  function relogio() {
    const p = P; if (p.e.regra !== 'relogio') return; relogioPara(); if (p.e.alvo) return; const s = p.lados[p.e.vez], b = el('<i class="pavio"><u></u></i>'); s.append(b); let r = 6000, a = performance.now(), seg = 6;
    p.tic = setInterval(() => { if (p !== P) return; const n = performance.now(); if (!p.parado) r -= n - a; a = n; b.firstChild.style.transform = `scaleX(${Math.max(0, r / 6000)})`; const q = Math.ceil(r / 1000); if (q !== seg) { seg = q; if (q <= 3 && q > 0) { Som.tique(); b.classList.add('pressa'); } } if (r <= 0 && !p.ocupado) { relogioPara(); p.quemJoga = p.e.vez; agir(R.tempo(p.e), [...p.viradas]); } }, 100);
  }
  // ----------
  // the rival walks in, says one line and leaves; a tap skips it
  async function entrada(op) {
    const p = P, d = el(`<div class="entrada"><img src="img/${op.retratos[1]}.webp" alt=""><p class="fala">${op.entrada}</p>${op.poderRival ? `<div class="traz">${Poderes.med(op.poderRival)}<span><b>${t('n_' + op.poderRival)}</b>${Poderes.frase(op.poderRival, op.nomes[1])}</span></div>` : ''}</div>`); p.tab.classList.add('guardada'); tela.append(d); Som.vez(1);
    anima(d.firstChild, [{ transform: 'translateX(110%) rotate(9deg)' }, { transform: 'translateX(-3%) rotate(-3deg)', offset: 0.75 }, { transform: 'rotate(-1.5deg)' }], { duration: 480, easing: 'ease-out' }); anima(d.children[1], [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(.4)', opacity: 0, offset: 0.55 }, { transform: 'none', opacity: 1 }], { duration: 760, easing: MOLA });
    await Promise.race([dorme(1500 + op.entrada.length * 42 + (op.poderRival ? 2600 : 0)), new Promise((ok) => { d.onpointerdown = ok; })]); if (P !== p) throw SAIU;
    await anima(d, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-24px)' }], { duration: 200 }); d.remove(); p.tab.classList.remove('guardada');
  }
  function iniciar(op, salvo) {
    encerrar(); const e = salvo ? R.reabrir(salvo.e) : R.nova({ ...op.cfg }, op.rnd || Math.random); if (op.escudo && !salvo) e.lados[0].escudo = op.escudo;
    P = { op, e, mostrada: e.lados.map((l) => l.vida), viradas: [], ocupado: true, seguidos: 0, quemJoga: e.vez, ia: op.nivel ? IA.criar(op.nivel) : null, humano: (i) => !op.nivel || i === 0 };
    P.ia?.importar(salvo?.ia);
    try { window.Casca?.telaAcesa(true); } catch { /* browser */ }
    montar(); const p = P, fogos = !salvo && e.regra === 'fogos' ? { t: 'fogos', pos: e.cartas.filter((c) => c.bomba).map((c) => c.pos) } : null;
    if (fogos) p.ia?.assistir([fogos], e); guardar();
    (async () => { if (op.entrada && !salvo) await entrada(op); if (!salvo) await dar(); if (fogos) await tocarEvento(fogos, [], 0); if (op.dica && !salvo) avisar(op.dica, null, 1500); const b0 = tela.querySelector('.bilhete'); if (b0) sopra(b0, 'carga'); p.ocupado = false; Som.vez(e.vez); proximo(); })().catch((x) => { if (x !== SAIU) throw x; });
  }
  function encerrar() { if (!P) return; clearInterval(P.tic); clearTimeout(P.someAviso); P.obs.disconnect(); P = null; fx.innerHTML = ''; Zoom.fechar(); try { window.Casca?.telaAcesa(false); } catch { /* browser */ } }
  return { iniciar, encerrar, papelada, el, get ativa() { return P; }, set parado(v) { if (P) P.parado = v; } };
})();
