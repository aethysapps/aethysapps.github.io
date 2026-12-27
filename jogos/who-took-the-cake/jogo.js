(() => {
  'use strict';
  const { t, ls } = Comum, R = Regras, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const IC = {
    volta: '<path d="M15 5l-7 7 7 7"/>', frente: '<path d="M9 5l7 7-7 7"/>', duvida: '<path d="M8.5 9a3.6 3.6 0 1 1 5.3 3.2c-1.3.7-1.8 1.4-1.8 2.8M12 19v.1"/>',
    ajuste: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.500" cy="7" r="2.500"/><circle cx="8.500" cy="17" r="2.500"/>',
    grade: '<rect x="4" y="4" width="7" height="7" rx="1.500"/><rect x="13" y="4" width="7" height="7" rx="1.500"/><rect x="4" y="13" width="7" height="7" rx="1.500"/><rect x="13" y="13" width="7" height="7" rx="1.500"/>',
    folhinha: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>', lupa: '<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>',
    caderno: '<rect x="6" y="3" width="13" height="18" rx="2"/><path d="M4 7h4M4 12h4M4 17h4M11 8h5M11 12h5"/>', lapis: '<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M13.500 6.500l4 4"/>',
    envia: '<path d="M12 15V4M8 7.500L12 3.500l4 4M5 12v8h14v-8"/>', casa: '<path d="M4 11l8-7 8 7M6 10v10h12V10"/>', certo: '<path d="M5 13l4.500 4.500L19 7"/>',
    fatia: '<path d="M3 12L15 5c3 1 5 3.500 6 7v7H3zM3 12h18M3 15.500h18"/>', balao: '<path d="M4 5h16v11h-9l-5 4v-4H4z"/>', xis: '<path d="M6 6l12 12M18 6L6 18"/>',
  };
  const IO = [ // one plain glyph per trade
    '<path d="M7 20h10v-7a4 4 0 0 0 0-8 5 5 0 0 0-10 0 4 4 0 0 0 0 8zM7 16h10"/>', '<circle cx="12" cy="8" r="2"/><path d="M12 6a3 3 0 1 1 2 3.500 3 3 0 1 1-4 0A3 3 0 1 1 12 6M12 12v9M12 18c2-3 4-3 6-3"/>',
    '<path d="M10 4v12M18 3v11M10 4l8-1"/><circle cx="7.500" cy="17" r="2.700"/><circle cx="15.500" cy="15" r="2.700"/>', '<path d="M6 4c2-1 4 1 6 1s4-2 6-1c3 2 1 7 0 9s-1 7-3 7-1-6-3-6-1 6-3 6-2-5-3-7-3-7 0-9z"/>',
    '<path d="M12 3a9 9 0 1 0 0 18c2 0 2-2 1-3s0-3 2-3h3c2 0 3-1 3-3 0-5-4-9-9-9z"/><path d="M8 9v.1M13 7.500v.1M7.500 14v.1"/>', '<circle cx="12" cy="12" r="5"/><path d="M7.500 15C4 17 2 19 3 20c2 1 8-2 12-6s7-9 6-10-3 1-5 2.500"/>',
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>', '<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.500" r="3.500"/><path d="M8 7l1.500-3h5L16 7"/>',
    '<path d="M2 20L9 6l4 8 2-3 7 9zM7 10l2 2 2-2"/>', '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
  ];
  const pintarIcones = (r = document) => r.querySelectorAll('i[data-i]').forEach((e) => { if (!e.firstChild) e.innerHTML = svg(IC[e.dataset.i]); });
  const foto = (m) => `img/r-${R.NOMES[m].toLowerCase()}.webp`, lg = () => Comum.idioma, nome = (i) => R.NOMES[J.caso.p[i]], oficio = (m) => R.TX[lg()].of[R.oficioDe(m)];
  const IDB = Object.keys(BOLOS);
  const vibra = (ms, f) => { if (ls.ler('wttc.vib', true)) Comum.vibrar(ms, f); };

  // ---- sound: paper, wood, plucked string
  const corda = (f, em = 0, v = 0.16) => { Comum.tom({ f, d: 0.5, tipo: 'triangle', v, em }); Comum.tom({ f: f * 2, d: 0.22, v: v * 0.35, em }); Comum.ruido({ f: 2600, d: 0.025, v: 0.06, em }); };
  const som = {
    papel: () => Comum.ruido({ f: 2400, ate: 900, d: 0.09, v: 0.14, q: 0.7 }), toque: () => { Comum.tom({ f: 300, ate: 190, d: 0.07, tipo: 'triangle', v: 0.16 }); Comum.ruido({ f: 1700, d: 0.03, v: 0.09 }); },
    ino: () => [523, 659, 784].forEach((f, i) => corda(f, i * 0.07)), cul: () => { [392, 466, 392].forEach((f, i) => corda(f, i * 0.09)); [0, 1, 2, 3].forEach((i) => Comum.ruido({ f: 3200 - i * 300, d: 0.04, v: 0.07, em: 0.12 + i * 0.05 })); },
    nao: () => { Comum.tom({ f: 150, ate: 85, d: 0.2, tipo: 'triangle', v: 0.3 }); Comum.ruido({ f: 420, d: 0.09, v: 0.16 }); }, dica: () => [880, 1175].forEach((f, i) => corda(f, i * 0.1, 0.09)),
    foge: () => { [330, 370, 415, 466, 523].forEach((f, i) => corda(f, 0.75 + i * 0.09, 0.1)); }, fim: () => [[392, 0], [523, 0.16], [659, 0.32], [784, 0.48], [659, 0.68], [784, 0.84], [1047, 1.04]].forEach(([f, e]) => { corda(f, e, 0.17); corda(f / 2, e, 0.07); }),
  };

  // ---- cases, days and saved progress
  const DIA = 864e5, BASE = Date.UTC(2026, 0, 5); // a Monday
  const deData = (n) => Date.UTC(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100), paraData = (ms) => { const d = new Date(ms); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
  const indDia = (n) => { const k = Math.round((deData(n) - BASE) / DIA); return ((k % 728) + 728) % 728; };
  const abrirCaso = (id) => { const x = id[0] === 'd' ? CASOS.diario[indDia(+id.slice(1))] : CASOS.arquivo[+id[1] - 1][+id.slice(3)]; return R.abrir(x); };
  const ordem = (id) => (id[0] === 'd' ? 7 + indDia(+id.slice(1)) : (+id[1] - 1) * 60 + +id.slice(3));
  const boloDe = (id) => IDB[(ordem(id) * 7 + (id[0] === 'a' ? +id[1] - 1 : 3)) % 20];
  const G = ls.ler('wttc.casos', {}) || {}; // id -> {ab, m, e, h, ms, g, ok}
  const salvar = () => ls.gravar('wttc.casos', G);
  const dataTexto = (n, o = { day: 'numeric', month: 'long' }) => new Date(deData(n)).toLocaleDateString(lg() === 'pt' ? 'pt-BR' : 'en-US', { ...o, timeZone: 'UTC' });
  const situacao = (id) => { const g = G[id]; return !g ? '' : g.ok ? (g.e || g.h ? 'ok' : 'limpo') : 'meio'; };

  // ---- screens
  let tela = 'inicio', folha = null, antes = null;
  function mostrar(n) { tela = n; for (const x of ['inicio', 'jogo', 'fim']) $('#t-' + x).hidden = x !== n; relogio(); }
  function inicio() {
    const hj = Comum.hoje(), id = 'd' + hj, novo = !Object.values(G).some((g) => g.ok), b = $('#b-principal'), c = abrirCaso(id);
    b.dataset.id = novo ? 'a1-0' : id; b.children[0].textContent = novo ? t('primeiro') : t({ '': 'hoje', meio: 'continuar' }[situacao(id)] ?? 'refeito'); b.children[1].textContent = novo ? BOLOS[boloDe('a1-0')][lg() === 'pt' ? 0 : 1] : `${dataTexto(hj)}, ${t('n' + c.n)}`;
    $('#fila').innerHTML = [8, 17, 12, 34, 29, 23].map((m) => `<span style="background-image:url(${foto(m)})"></span>`).join(''); mostrar('inicio');
  }
  const J = { id: null, caso: null, g: null, pista: -1, sel: -1, dica: null, guia: 0, pronto: false };
  let t0 = 0, parado = false; // running clock start, 0 = stopped
  function relogio() { const corre = tela === 'jogo' && !folha && !parado && !document.hidden && J.g && !J.g.ok; if (corre && !t0) t0 = performance.now(); else if (!corre && t0) { if (J.g && !J.g.ok) { J.g.ms += performance.now() - t0; salvar(); } t0 = 0; } }

  function jogar(id, rever) {
    J.id = id; J.caso = abrirCaso(id); if (rever !== true && G[id]?.ok) { fim(true); return; }
    J.g = G[id] ||= { ab: 1 << J.caso.i, m: {}, e: 0, h: 0, ms: 0, g: {} }; J.pista = J.caso.i; J.sel = -1; J.dica = null; J.guia = id === 'a1-0' && J.g.ab === 1 << J.caso.i ? 1 : 0;
    const novo = J.g.ab === 1 << J.caso.i, b = BOLOS[boloDe(id)], nb = b[lg() === 'pt' ? 0 : 1], sub = id[0] === 'd' ? `${dataTexto(+id.slice(1))}, ${t('n' + J.caso.n)}` : `${t('n' + J.caso.n)}, ${t('caso', { n: +id.slice(3) + 1 }).toLowerCase()}`;
    $('#j-nome').textContent = $('#fi-nome').textContent = nb; $('#j-sub').textContent = $('#fi-sub').textContent = sub; $('#fi-bolo').src = `img/b-${boloDe(id)}.webp`;
    montar(novo); mostrar('jogo'); if (J.g.ok) { J.sel = -1; } pintarTudo();
    if (novo) { const s = $('#sumico'); s.querySelector('img').src = `img/b-${boloDe(id)}.webp`; s.children[1].textContent = nb; s.children[2].textContent = t('sumiu'); s.hidden = false; som.foge(); clearTimeout(s.tm); const f = () => { if (s.hidden) return; s.hidden = true; clearTimeout(s.tm); $$('.carta').forEach((c, i) => { c.style.animationDelay = i * 22 + 'ms'; c.classList.add('entra'); }); [0, 1, 2, 3, 4].forEach((i) => Comum.ruido({ f: 2200, ate: 900, d: 0.06, v: 0.09, em: i * 0.08 })); setTimeout(() => $$('.carta').forEach((c) => { c.classList.remove('entra'); c.style.animationDelay = ''; }), 950); }; s.onclick = f; s.tm = setTimeout(f, Comum.calmo() ? 900 : 1850); }
    else $('#sumico').hidden = true;
  }
  function montar() {
    const n = J.caso.p.length;
    $('#cols').innerHTML = [...'ABCD'].map((x) => `<b>${x}</b>`).join(''); $('#rows').innerHTML = [...Array(n / 4)].map((_, i) => `<b>${i + 1}</b>`).join('');
    $('#mesa').innerHTML = J.caso.p.map((m, i) => `<button class="carta" data-c="${i}"><span class="ft" style="background-image:url(${foto(m)})"></span><span class="nm"><i>${svg(IO[R.oficioDe(m)])}</i>${R.NOMES[m]}</span><span class="of">${oficio(m)}</span><span class="sl"><i></i></span><span class="bl"><i>${svg(IC.balao)}</i></span><span class="lp"></span></button>`).join('');
  }
  const viva = (i) => !!J.caso.c[i] && !!(J.g.ab >> i & 1) && !!(R.compilar(J.caso.c[i], J.caso).length && (R.toca(R.compilar(J.caso.c[i], J.caso)) & ~J.g.ab));
  const vivas = () => R.casas(J.g.ab).filter(viva);
  const texto = (i) => J.caso.c[i] ? R.falar(J.caso, i, lg()).replace(/\[([ab]):([^\]]*)\]/g, '<span class="m$1">$2</span>') : `<span class="papo">${CONVERSAS[lg()][J.caso.p[i]]}</span>`;

  function pintarTudo() {
    const { caso, g } = J, p = J.pista, [a, b] = caso.c[p] ? R.realce(caso.c[p], caso) : [0, 0], cj = caso.c[p] ? R.ler(caso.c[p]) : null, ref = cj ? R.citados(caso.c[p]) : 0;
    $('#mesa').classList.toggle('foco', !!(a | b) && !g.ok);
    $$('.carta').forEach((e, i) => {
      const ab = g.ab >> i & 1, cu = caso.s >> i & 1, k = e.classList, m = g.m[i] || 0;
      k.toggle('ino', !!ab && !cu); k.toggle('cul', !!ab && !!cu); k.toggle('viva', viva(i)); k.toggle('a', !g.ok && !!(a >> i & 1)); k.toggle('b', !g.ok && !!(b >> i & 1)); k.toggle('fala', i === p); k.toggle('ref', !g.ok && i !== p && !!(ref >> i & 1)); k.toggle('sel', i === J.sel);
      e.dataset.m = ab ? 0 : m; e.querySelector('.sl i').innerHTML = ab ? svg(cu ? IC.fatia : IC.certo) : ''; e.querySelector('.lp').innerHTML = m === 1 ? `<i>${svg(IC.certo)}</i>` : m === 2 ? `<i>${svg(IC.fatia)}</i>` : m ? '?' : '';
      e.setAttribute('aria-label', `${nome(i)}, ${oficio(caso.p[i])}, ${'ABCD'[i % 4]}${R.lin(i) + 1}, ${ab ? t(cu ? 'cumplice' : 'inocente') : t('fechadoAinda')}`);
    });
    const marca = (el, tipo) => el.forEach((e, i) => { e.className = !cj || g.ok ? '' : cj.s === tipo + i ? 'on' : cj.r[0] === tipo + i ? 'on2' : ''; }); marca($$('#cols b'), 'C'); marca($$('#rows b'), 'L');
    $('#j-conta b').textContent = R.pop(g.ab & caso.s);
    $('#fala').className = caso.s >> p & 1 ? 'cul' : 'ino'; $('#fl-foto').src = foto(caso.p[p]); $('#fl-nome').textContent = `${nome(p)}, ${oficio(caso.p[p])}`; $('#fl-texto').innerHTML = texto(p);
    const v = vivas(), ac = $('#acoes');
    if (J.sel >= 0) ac.innerHTML = `<div class="alvo"><b>${nome(J.sel)}</b><small>${oficio(caso.p[J.sel])}</small></div><button data-a="lapis" aria-label="${t('lapis')}"><i>${svg(IC.lapis)}</i></button><button class="vi" data-a="ino">${t('inocente')}</button><button class="vc" data-a="cul">${t('cumplice')}</button>`;
    else if (J.dica) ac.innerHTML = `<button data-a="ant" aria-label="${t('anterior')}" ${J.dica.pistas.length < 2 ? 'disabled' : ''}><i>${svg(IC.volta)}</i></button><button data-a="prox" aria-label="${t('proxima')}" ${J.dica.pistas.length < 2 ? 'disabled' : ''}><i>${svg(IC.frente)}</i></button><button class="cresce dc" data-a="dica">${J.dica.quem ? t('dica2', { nome: nome(J.dica.casa) }) : `${J.dica.pistas.length > 1 ? t('dica1n', { n: J.dica.pistas.length }) : t('dica1')}. ${t('quem')}`}</button>`;
    else if (g.ok) ac.innerHTML = `<button class="cresce dc" data-a="fim">${t('voltar')}</button>`;
    else ac.innerHTML = `<button data-a="ant" aria-label="${t('anterior')}" ${v.length < 2 && v[0] === p ? 'disabled' : ''}><i>${svg(IC.volta)}</i></button><button data-a="prox" aria-label="${t('proxima')}" ${v.length < 2 && v[0] === p ? 'disabled' : ''}><i>${svg(IC.frente)}</i></button><button class="cresce" data-a="caderno"><i>${svg(IC.caderno)}</i>${t('caderno')}</button><button class="cresce dc" data-a="dica"><i>${svg(IC.lupa)}</i>${t('dica')}</button>`;
    $$('.pisca').forEach((e) => e.classList.remove('pisca')); if (J.dica?.quem && J.sel < 0) $$('.carta')[J.dica.casa].classList.add('pisca');
    const gu = $('#guia'); gu.hidden = !J.guia;
    if (J.guia) { const q = R.passoMinimo(caso, g.ab, 1, true); const x = q ? R.casas(q.culp | q.inoc)[0] : -1; gu.textContent = t('g' + J.guia, { nome: J.guia === 2 && J.sel >= 0 ? nome(J.sel) : x >= 0 ? nome(x) : '' }); if (J.guia === 1 && x >= 0) $$('.carta')[x].classList.add('pisca'); }
    lista($('#lateral .lista'));
  }
  function lista(el) {
    const ab = R.casas(J.g.ab), v = ab.filter(viva), s = ab.filter((i) => J.caso.c[i] && !viva(i)), f = ab.filter((i) => !J.caso.c[i]);
    const li = (i, k) => `<button class="linha ${k} ${J.caso.s >> i & 1 ? 'cul' : ''} ${i === J.pista ? 'on' : ''} ${J.dica?.pistas.includes(i) ? 'usa' : ''}" data-l="${i}"><img src="${foto(J.caso.p[i])}" alt=""><div><b>${nome(i)}, ${'ABCD'[i % 4]}${R.lin(i) + 1}</b><span>${texto(i)}</span></div></button>`;
    el.innerHTML = (v.length ? `<h3>${t('vivas')}</h3>` + v.map((i) => li(i, '')).join('') : '') + (s.length ? `<h3>${t('gastas')}</h3>` + s.map((i) => li(i, 'gasta')).join('') : '') + (f.length ? `<h3>${t('fofoca')}</h3>` + f.map((i) => li(i, 'gasta')).join('') : '');
  }
  let tmr = 0; function recado(x) { const r = $('#recado'); r.textContent = x; r.classList.add('on'); clearTimeout(tmr); tmr = setTimeout(() => r.classList.remove('on'), 2200); }
  function anima(e, k) { e.classList.remove(k); void e.offsetWidth; e.classList.add(k); setTimeout(() => e.classList.remove(k), 500); }
  function migalhas(e, cores) {
    if (Comum.calmo() || !e.animate) return; const r = e.getBoundingClientRect();
    for (let i = 0; i < 12; i++) { const d = document.createElement('div'), s = 4 + Math.random() * 6; d.className = 'migalha'; d.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;width:${s}px;height:${s * 0.8}px;background:${cores[i % cores.length]}`; document.body.append(d); const x = (Math.random() - 0.5) * 130, y = -30 - Math.random() * 60; d.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x * 0.7}px,${y}px) rotate(120deg)`, opacity: 1, offset: 0.4, easing: 'ease-in' }, { transform: `translate(${x}px,${90}px) rotate(300deg)`, opacity: 0 }], { duration: 650 + Math.random() * 250, easing: 'ease-out' }).onfinish = () => d.remove(); }
  }

  function tocarCarta(i) {
    if (!(J.g.ab >> i & 1)) { J.sel = J.sel === i ? -1 : i; som.toque(); vibra(8, 60); if (J.guia === 1) J.guia = 2; } else { J.pista = i; J.sel = -1; som.papel(); if (J.guia === 3 && R.pop(J.g.ab) > 3) J.guia = 0; }
    pintarTudo();
  }
  function veredito(culpa) {
    const i = J.sel, e = $$('.carta')[i], r = R.julgar(J.caso, J.g.ab, i, culpa);
    if (r !== 'certo') { J.g.e++; J.g.g[i] = 2; salvar(); som.nao(); vibra(40, 160); anima(e, 'nao'); recado(t(r)); return; }
    if (!J.g.g[i]) J.g.g[i] = J.dica?.casa === i ? 3 : 1; J.g.ab |= 1 << i; delete J.g.m[i]; J.sel = -1; J.dica = null; J.pista = i; if (J.guia) J.guia = J.guia === 2 ? 3 : J.guia === 3 ? 4 : 0;
    som[culpa ? 'cul' : 'ino'](); vibra(culpa ? 26 : 16, 110); salvar(); pintarTudo(); anima(e, 'vira'); migalhas(e, culpa ? ['#c22a56', '#f9d3de', '#8a5a34'] : ['#fff', '#bcdb9b', '#ffc928']);
    if (J.g.ab === R.todosDe(J.caso)) { relogio(); if (t0) { J.g.ms += performance.now() - t0; t0 = 0; } J.g.ok = 1; salvar(); setTimeout(() => { if (tela === 'jogo' && J.g.ok) fim(); }, 1100); }
  }
  function dica() {
    if (J.dica) { if (!J.dica.quem) { J.dica.quem = true; som.dica(); pintarTudo(); } return; }
    const p = R.passoMinimo(J.caso, J.g.ab, 3, true); if (!p) return; const x = p.grupos[0];
    J.dica = { pistas: x.pistas, casa: R.casas(x.culp | x.inoc)[0], quem: false }; J.pista = x.pistas[0]; J.g.h++; salvar(); som.dica(); vibra(10); pintarTudo();
  }
  function girar(d) { const v = J.dica ? J.dica.pistas : vivas(); if (!v.length) return; const k = v.indexOf(J.pista); J.pista = v[((k < 0 ? (d > 0 ? -1 : 0) : k) + d + v.length) % v.length]; som.papel(); pintarTudo(); }

  function fim(quieto) {
    const { caso, id, g = G[id] } = J; J.g = G[id]; const pt = lg() === 'pt', bo = boloDe(id), cs = Comum.embaralhar(R.casas(caso.s), Comum.sorte(ordem(id) + 1)), n = (k) => R.NOMES[caso.p[cs[k % cs.length]]], G2 = J.g;
    $('#f-cena').src = `img/f-${bo}.webp`; $('#f-titulo').textContent = t('resolvido'); $('#f-selo').textContent = G2.e || G2.h ? '' : t('limpo');
    $('#f-texto').textContent = BOLOS[bo][pt ? 2 : 3].replace('{a}', n(0)).replace('{b}', n(1)) + ' ' + FINAIS[lg()][ordem(id) % 17];
    $('#f-bando').innerHTML = cs.map((i, k) => `<img src="${foto(caso.p[i])}" alt="${R.NOMES[caso.p[i]]}" style="animation-delay:${quieto ? 0 : 0.5 + k * 0.07}s">`).join('');
    $('#f-num').innerHTML = `<span><b>${mmss(G2.ms)}</b>${t('tempo')}</span><span><b>${G2.e}</b>${t(G2.e === 1 ? 'chute' : 'chutes')}</span><span><b>${G2.h}</b>${t(G2.h === 1 ? 'dicaN' : 'dicas')}</span>`;
    const px = proximo(id); $('#b-prox').dataset.id = px; $('#b-prox b').textContent = px[0] === 'd' ? t('hoje') : t('proximo'); mostrar('fim'); $('.rolo').scrollTop = 0; if (!quieto) { som.fim(); vibra(30, 140); }
  }
  const mmss = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  function proximo(id) {
    const hj = 'd' + Comum.hoje(), nv = id[0] === 'a' ? +id[1] : abrirCaso(id).n, de = id[0] === 'a' ? +id.slice(3) + 1 : 0;
    for (let k = 0; k < 240; k++) { const q = (nv - 1) * 60 + de + k, x = `a${(Math.floor(q / 60) % 4) + 1}-${q % 60}`; if (!G[x]?.ok) return x; } return G[hj]?.ok ? 'a1-0' : hj;
  }
  function compartilhar() {
    const g = J.g, c = J.caso, q = ['⬜', '🟩', '🟨', '🟦'], l = []; for (let r = 0; r < c.p.length / 4; r++) l.push([0, 1, 2, 3].map((k) => (r * 4 + k === c.i ? '⬜' : q[g.g[r * 4 + k] || 1])).join(''));
    const tx = `Who Took the Cake\n${J.id[0] === 'd' ? dataTexto(+J.id.slice(1), { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' : t('caso', { n: +J.id.slice(3) + 1 }) + ', '}${t('n' + c.n)}\n${mmss(g.ms)}, ${g.e} ${t(g.e === 1 ? 'chute' : 'chutes')}, ${g.h} ${t(g.h === 1 ? 'dicaN' : 'dicas')}\n${l.join('\n')}`;
    if (window.Casca?.compartilhar) { window.Casca.compartilhar(tx); return; }
    const velho = () => { const a = document.createElement('textarea'); a.value = tx; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { document.execCommand('copy'); } catch { /* blocked */ } a.remove(); };
    const ok = () => { const s = $('#b-comp span'); s.textContent = t('copiado'); setTimeout(() => { s.textContent = t('compartilhar'); }, 1800); };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(tx).then(ok, () => { velho(); ok(); }); else { velho(); ok(); }
  }

  // ---- sheets: archive, calendar, rules, settings, notebook
  let aba = 1, mes = 0;
  const mini = (f, m, n = 20) => `<svg class="mini" viewBox="0 0 44 ${(n / 4) * 11}">${[...Array(n)].map((_, i) => `<rect class="${f.includes(i) ? 'f' : m.includes(i) ? 'm' : ''}" x="${(i % 4) * 11 + 0.5}" y="${Math.floor(i / 4) * 11 + 0.5}" width="10" height="10" rx="2"/>`).join('')}</svg>`;
  const FOLHAS = {
    arquivo(c) {
      c.innerHTML = `<div class="abas">${[1, 2, 3, 4].map((n) => `<button data-aba="${n}" class="${n === aba ? 'on' : ''}">${t('n' + n)}<small>${t('feitos', { n: CASOS.arquivo[n - 1].filter((_, k) => G[`a${n}-${k}`]?.ok).length, t: 60 })}</small></button>`).join('')}</div><div class="casos">${CASOS.arquivo[aba - 1].map((_, k) => `<button data-id="a${aba}-${k}" class="${situacao(`a${aba}-${k}`)}">${k + 1}</button>`).join('')}</div>`;
    },
    calendario(c) {
      const hj = Comum.hoje(), d = new Date(deData(hj)); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + mes); const ini = d.getTime(), n = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(), vazio = (d.getUTCDay() + 6) % 7;
      let seq = 0; for (let q = deData(hj) - (G['d' + hj]?.ok ? 0 : DIA); G['d' + paraData(q)]?.ok; q -= DIA) seq++;
      c.innerHTML = `<div class="mes"><button class="ic" data-mes="-1" aria-label="${t('mesAnterior')}"><i>${svg(IC.volta)}</i></button><b>${dataTexto(paraData(ini), { month: 'long', year: 'numeric' })}</b><button class="ic" data-mes="1" aria-label="${t('mesSeguinte')}" ${mes >= 0 ? 'disabled style="opacity:.3"' : ''}><i>${svg(IC.frente)}</i></button></div><div class="dias">${t('seg').split(' ').map((x) => `<span>${x}</span>`).join('')}${'<span></span>'.repeat(vazio)}${[...Array(n)].map((_, k) => { const x = paraData(ini + k * DIA); return `<button data-id="d${x}" class="${situacao('d' + x)} ${x === hj ? 'hoje' : ''}" ${x > hj ? 'disabled' : ''}>${k + 1}</button>`; }).join('')}</div><p class="leg">${t('sequencia', { n: seq })}</p>`;
    },
    regras(c) {
      const d = [['rViz', [9], [4, 5, 6, 8, 10, 12, 13, 14]], ['rLin', [5], [4, 6, 7]], ['rCol', [5], [1, 9, 13, 17]], ['rAci', [14], [2, 6, 10]], ['rEsq', [11], [8, 9, 10]], ['rEnt', [1, 17], [5, 9, 13]], ['rBor', [], [0, 1, 2, 3, 4, 7, 8, 11, 12, 15, 16, 17, 18, 19]], ['rOf', [6], [3, 13]]];
      c.innerHTML = `<div class="re"><p>${t('r1')}</p><p>${t('r2')}</p><p>${t('r3')}</p></div><div class="def">${d.map(([k, f, m]) => `<div>${mini(f, m)}<span>${t(k)}</span></div>`).join('')}</div>`;
    },
    ajustes(c) {
      const vib = ls.ler('wttc.vib', true), on = (v) => t(v ? 'ligado' : 'desligado');
      c.innerHTML = `<div class="op">${t('som')}<button data-op="som">${on(!Comum.mudo)}</button></div><div class="op">${t('vibracao')}<button data-op="vib">${on(vib)}</button></div><div class="op">${t('idioma')}<div><button data-op="en" class="${lg() === 'en' ? 'on' : ''}">English</button><button data-op="pt" class="${lg() === 'pt' ? 'on' : ''}">Português</button></div></div>`;
    },
    caderno(c) { c.innerHTML = '<div class="lista"></div>'; lista(c.firstChild); },
  };
  function abrirFolha(n) { folha = n; $('#fo-tit').textContent = t(n); FOLHAS[n]($('#fo-corpo')); $('#fo-corpo').scrollTop = 0; $('#t-folha').hidden = false; som.papel(); relogio(); }
  function fecharFolha() { folha = null; $('#t-folha').hidden = true; relogio(); }
  function sair() { J.sel = -1; J.dica = null; if (J.g?.ok) { fim(true); return; } inicio(); som.papel(); }

  document.addEventListener('click', (ev) => {
    const e = ev.target.closest('button'); if (!e || e.disabled) return; const d = e.dataset;
    if (d.c != null) return tocarCarta(+d.c);
    if (d.l != null) { J.pista = +d.l; J.sel = -1; if (folha) fecharFolha(); som.papel(); return pintarTudo(); }
    if (d.a) return { ino: () => veredito(false), cul: () => veredito(true), lapis: () => { J.g.m[J.sel] = ((J.g.m[J.sel] || 0) + 1) % 4; salvar(); som.toque(); pintarTudo(); }, dica, caderno: () => abrirFolha('caderno'), ant: () => girar(-1), prox: () => girar(1), fim: () => fim(true) }[d.a]();
    if (d.ir) { if (d.ir === 'calendario') mes = 0; return abrirFolha(d.ir); }
    if (d.aba) { aba = +d.aba; som.toque(); return FOLHAS.arquivo($('#fo-corpo')); }
    if (d.mes) { mes = Math.min(0, mes + +d.mes); som.toque(); return FOLHAS.calendario($('#fo-corpo')); }
    if (d.op) { if (d.op === 'som') Comum.mutar(!Comum.mudo); else if (d.op === 'vib') { ls.gravar('wttc.vib', !ls.ler('wttc.vib', true)); vibra(20); } else { Comum.trocarIdioma(d.op, 'wttc.idioma'); $('#fo-tit').textContent = t('ajustes'); if (tela === 'inicio') inicio(); } som.toque(); return FOLHAS.ajustes($('#fo-corpo')); }
    if (e.id === 'b-fecha') { fecharFolha(); return som.papel(); }
    if (e.id === 'b-sair') return sair(); if (e.id === 'b-comp') return compartilhar(); if (e.id === 'b-casa') { inicio(); return som.papel(); }
    if (e.id === 'b-ver') return jogar(J.id, true);
    if (d.id) { if (folha) fecharFolha(); if (d.id[0] === 'a') aba = +d.id[1]; som.toque(); return jogar(d.id); }
  });
  // hold a card = pencil mark
  let seg = 0; $('#mesa').addEventListener('pointerdown', (ev) => { const c = ev.target.closest('.carta'); delete $('#mesa').dataset.engole; if (!c) return; clearTimeout(seg); const i = +c.dataset.c; seg = setTimeout(() => { if (J.g.ab >> i & 1) return; J.g.m[i] = ((J.g.m[i] || 0) + 1) % 4; J.sel = i; salvar(); som.toque(); vibra(18, 120); pintarTudo(); $('#mesa').dataset.engole = 1; }, 420); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('#mesa').addEventListener(n, () => clearTimeout(seg)); $('#mesa').addEventListener('contextmenu', (e) => e.preventDefault());
  $('#mesa').addEventListener('click', (e) => { if ($('#mesa').dataset.engole) { delete $('#mesa').dataset.engole; e.stopPropagation(); } }, true);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') window.voltar(); });

  window.pausar = () => { parado = true; relogio(); }; window.retomar = () => { parado = false; relogio(); };
  window.voltar = () => { if (folha) { fecharFolha(); return true; } if (tela === 'jogo') { if (J.sel >= 0) { J.sel = -1; pintarTudo(); } else sair(); return true; } if (tela === 'fim') { inicio(); return true; } return false; };
  window.__jogo = { J, G, tocarCarta, fim, jogar };
  Comum.usarTextos(TEXTOS, 'wttc.idioma'); pintarIcones(); window.Casca?.cor?.('#2b2f5b'); inicio();
})();
