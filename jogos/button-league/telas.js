// Menus, cup, league, workshop, results. Every screen is rebuilt from the saved state.
const Telas = (() => {
  'use strict';
  const { t, ls } = Comum, D = Desenho, R = Regras, raiz = document.querySelector('#telas'), folha = document.querySelector('#folha'), pt = () => Comum.idioma === 'pt';
  let atual = 'inicio', args = {}, aba = 'aba_mat', nivelF = 0;
  // ---- saved things
  const est = () => { const e = ls.ler('bl.estojo', null) || { times: [], uso: 0 }; if (!e.times.length) e.times.push(novoTime()); return e; };
  function novoTime(seed = Math.random()) { const m = Times.PADRAO(), l = Comum.embaralhar(pt() ? Times.NOMES : Times.NOMES_EN).slice(0, 7); m.nomes = l; m.semente = seed; return m; }
  let E = null; const salvarE = () => ls.gravar('bl.estojo', E);
  const meu = () => { const m = E.times[E.uso]; return { ...m, nome: m.nome || t('seuTime'), sigla: Times.sigla(m.nome || t('seuTime')) }; };
  const premios = () => ls.ler('bl.premios', {});
  const tem = (x) => x.livre || (x.de ? premios()[x.de] : premios()['taca-' + x.taca]);
  const rival = (id) => Times.traduzir(Times.rival(id), pt());
  const timeDe = (id) => (id === 'eu' ? meu() : rival(id));
  const conf = () => Object.assign({ nivel: 0, rival: 'padaria', lances: 40, bola: 'bola', avisar: true, tabela: false, frente: false }, ls.ler('bl.conf', {}));
  const setConf = (o) => ls.gravar('bl.conf', { ...conf(), ...o });
  // ---- html helpers
  const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const topo = (titulo, extra = '') => `<header class="topo"><button class="redondo" data-ir="voltar" aria-label="${t('voltar')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4.5 8 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><h1>${titulo}</h1>${extra || '<span class="redondo vazio"></span>'}</header>`;
  const seg = (nome, ops, v) => `<div class="seg" role="radiogroup" data-seg="${nome}">${ops.map(([id, r]) => `<button role="radio" aria-checked="${String(id) === String(v)}" data-v="${id}">${r}</button>`).join('')}</div>`;
  const tela = (html, classe) => { raiz.className = classe; raiz.innerHTML = html; raiz.scrollTop = 0; raiz.querySelectorAll('canvas[data-bot]').forEach(pintarBot); raiz.querySelectorAll('canvas[data-esc]').forEach(pintarEsc); };
  const bot = (id, n, px, c = '') => `<canvas class="cb ${c}" data-bot="${id}" data-n="${n}" data-px="${px}" style="width:${px}px;height:${px}px"></canvas>`;
  const esc = (id, px) => `<canvas class="ce" data-esc="${id}" style="width:${px}px;height:${px}px"></canvas>`;
  function pintarBot(c) { const px = +c.dataset.px, e = Math.min(devicePixelRatio || 1, 2.5); c.width = c.height = px * e; const g = c.getContext('2d'); g.scale(e, e); const T = c._t || (c.dataset.bot.startsWith('slot') ? E.times[+c.dataset.bot.slice(4)] : timeDe(c.dataset.bot)); D.porBotao(g, T, c.dataset.n, px * 0.43, px * 0.44, px * 0.38, 0, 1, true, e); }
  function pintarEsc(c) { const px = +c.style.width.replace('px', ''), e = Math.min(devicePixelRatio || 1, 2.5); c.width = c.height = px * e; const g = c.getContext('2d'); g.scale(e, e); g.translate(px / 2, px / 2); const T = timeDe(c.dataset.esc); D.escudo(g, T.escudo, px * 0.42, T.nome); }
  const retrato = (id, c = '') => `<img class="ret ${c}" src="arte/${id}.webp" alt="${h(rival(id).tecnico)}">`;

  // ---- screens
  const T = {
    inicio() {
      const sal = ls.ler('bl.partida', null);
      tela(`<img class="cartaz" src="arte/capa.webp" alt=""><div class="titulo"><h1><span>Button</span><span>League</span></h1><p>${t('sub')}</p></div><nav class="base"><button class="acr verm grande" data-ir="jogar">${sal ? t('continuar') : t('jogar')}</button><div class="dupla">${sal || ls.ler('bl.jogos', 0) ? `<button class="acr leite" data-ir="modos">${t('outros')}</button>` : ''}<button class="acr petro" data-ir="oficina">${t('oficina')}</button></div></nav><button class="redondo canto" data-ir="ajustes" aria-label="${t('ajustes')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h2M12 17h8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="7" r="2.8" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="9" cy="17" r="2.8" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button>`, 'inicio');
    },
    modos() {
      const sal = ls.ler('bl.partida', null), c = ls.ler('bl.copa', null), l = ls.ler('bl.liga', null), f = Object.keys(ls.ler('bl.desafios', {})).length;
      const it = (ir, ic, a, b, cl = '') => `<li><button class="item ${cl}" data-ir="${ir}">${ic}<span><b>${a}</b><small>${b}</small></span></button></li>`;
      tela(topo(t('jogar')) + `<ul class="lista papel">${sal ? it('retomar', `<span class="par">${esc('eu', 44)}</span>`, t('retomar'), `${h(sal.cfg.times[0].nome)} ${sal.S.placar[0]} x ${sal.S.placar[1]} ${h(sal.cfg.times[1].nome)}`, 'quente') : ''}
        ${it('amistoso', bot('padaria', 8, 52), t('amistoso'), t('amistosoD'))}${it('copa', '<img class="ico" src="arte/taca.webp" alt="">', t('copa'), c && !c.fim ? nomeRodada(c.r) : t('copaD'))}${it('liga', bot('relojoaria', 10, 52), t('liga'), l && !l.fim ? t('rodada', { n: l.r + 1 }) : t('ligaD'))}${it('desafios', bot('oficina', 7, 52), t('desafios'), f ? t('vezes', { n: f }) : t('desafiosD'))}${it('dois', `<span class="par">${bot('eu', 9, 40)}${bot('feira', 5, 40)}</span>`, t('dois'), t('doisD'))}</ul>`, 'mad');
    },
    amistoso() { preJogo(false); }, dois() { preJogo(true); },
    copa() {
      let c = ls.ler('bl.copa', null); if (!c) return novoTorneio('copa');
      const linha = (j) => { const q = j.p ? [j.p[0], j.p[1]] : ['', '']; return `<li class="${j.a === 'eu' || j.b === 'eu' ? 'meu' : ''}">${[0, 1].map((i) => { const id = i ? j.b : j.a; return `<span class="${j.v && j.v !== id ? 'fora' : ''}">${id ? esc(id, 26) + `<b>${h(timeDe(id).nome)}</b><i>${q[i]}${j.pen ? `<small>${j.pen[i]}</small>` : ''}</i>` : '<b class="nada">?</b>'}</span>`; }).join('')}</li>`; };
      const j = c.fim ? null : c.f[c.r].find((x) => x.a === 'eu' || x.b === 'eu'), adv = j && (j.a === 'eu' ? j.b : j.a);
      tela(topo(t('copa')) + `<div class="cols"><div class="papel chave">${c.f.map((f, i) => `<h2>${nomeRodada(i)}</h2><ul>${f.map(linha).join('')}</ul>`).join('')}</div>${c.fim ? `<div class="papel fimt">${c.ganhou ? '<img src="arte/taca.webp" alt="">' : ''}<h2>${t(c.ganhou ? 'campeao' : 'eliminado')}</h2><button class="acr verm" data-ir="novaCopa">${t('novaCopa')}</button></div>` : cartaz(adv, 'jogarCopa', c.nivel)}</div>`, 'mad');
    },
    liga() {
      const l = ls.ler('bl.liga', null); if (!l) return novoTorneio('liga'); const tb = tabelaLiga(l);
      tela(topo(t('liga')) + `<div class="cols"><div class="papel"><table><thead><tr><th></th><th>${t('tabelaT')}</th>${['j', 'v', 'e', 'd', 'sg', 'p'].map((x) => `<th>${t(x)}</th>`).join('')}</tr></thead><tbody>${tb.map((x, i) => `<tr class="${x.id === 'eu' ? 'meu' : ''}"><td>${i + 1}</td><td>${esc(x.id, 24)}<b>${h(timeDe(x.id).nome)}</b></td><td>${x.j}</td><td>${x.v}</td><td>${x.e}</td><td>${x.d}</td><td>${x.s}</td><td><b>${x.p}</b></td></tr>`).join('')}</tbody></table></div>${l.fim ? `<div class="papel fimt">${tb[0].id === 'eu' ? '<img src="arte/taca.webp" alt="">' : ''}<h2>${tb[0].id === 'eu' ? t('campeao') : t('posicao', { n: tb.findIndex((x) => x.id === 'eu') + 1 })}</h2><button class="acr verm" data-ir="novaLiga">${t('novaLiga')}</button></div>` : cartaz(l.ordem[l.r], 'jogarLiga', nivelLiga(l), t('rodada', { n: l.r + 1 }))}</div>`, 'mad');
    },
    novo() { const q = args.q; tela(topo(t(q === 'copa' ? 'novaCopa' : 'novaLiga')) + `<div class="papel novo"><img src="arte/taca.webp" alt=""><h2>${t('niveis')}</h2>${seg('nivelF', [0, 1, 2, 3].map((n) => [n, t('n' + n)]), nivelF)}<button class="acr verm grande" data-ir="criar">${t('campo')}</button></div>`, 'mad'); },
    desafios() {
      const f = ls.ler('bl.desafios', {}); tela(topo(t('desafios')) + `<div class="lousa"><p>${t('desafiosD')}</p><ol>${Desafios.LISTA.map((d, i) => { const ab = i === 0 || f[i] || f[i - 1] || f[i - 2] || i < 3; return `<li><button data-des="${i}" ${ab ? '' : 'disabled'} class="${f[i] ? 'ok' : ''}"><canvas data-q="${i}"></canvas><b>${i + 1}</b></button></li>`; }).join('')}</ol></div>`, 'mad');
      raiz.querySelectorAll('canvas[data-q]').forEach((c) => { const d = Desafios.LISTA[+c.dataset.q]; c.width = 160; c.height = 150; const g = c.getContext('2d'), k = 1.5; g.strokeStyle = 'rgba(245,245,230,.85)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.translate(5, 8); g.strokeRect(0, 0, 150, 134); g.strokeRect(31, 0, 87, 37); g.lineWidth = 6; g.beginPath(); g.moveTo(R.G0 * k, 0); g.lineTo(R.G1 * k, 0); g.stroke(); g.lineWidth = 3; d.ele.forEach(([x, y]) => { g.beginPath(); g.moveTo(x * k - 6, y * k - 6); g.lineTo(x * k + 6, y * k + 6); g.moveTo(x * k + 6, y * k - 6); g.lineTo(x * k - 6, y * k + 6); g.stroke(); }); d.eu.forEach(([x, y]) => { D.circ(g, x * k, y * k, 7); g.stroke(); }); g.fillStyle = '#ffe278'; D.circ(g, d.b[0] * k, d.b[1] * k, 4.5); g.fill(); });
    },
    oficina() { oficina(); },
    ajustes() { tela(topo(t('ajustes')) + ajustesHtml() + `<button class="lig" data-ir="ajuda">${t('ajuda')}</button><button class="lig" data-ir="apagar">${t('apagar')}</button>`, 'mad estreita'); },
    ajuda() { tela(topo(t('ajuda')) + `<ol class="papel regras">${[1, 2, 3, 4, 5, 6].map((n) => `<li>${t('r' + n)}</li>`).join('')}</ol>`, 'mad estreita'); },
    fim() { telaFim(); },
  };
  const nomeRodada = (r) => t(['quartas', 'semi', 'final'][r]);
  const ajustesHtml = () => { const p = Object.assign({ mira: 'media', vibrar: true }, ls.ler('bl.pref', {})); return `<div class="papel forms"><h2>${t('som')}</h2>${seg('som', [[1, t('sim')], [0, t('nao')]], Comum.mudo ? 0 : 1)}<h2>${t('vibrar')}</h2>${seg('vibrar', [[1, t('sim')], [0, t('nao')]], p.vibrar ? 1 : 0)}<h2>${t('mira')}</h2>${seg('mira', ['curta', 'media', 'longa'].map((x) => [x, t(x)]), p.mira)}<h2>${t('idioma')}</h2>${seg('idioma', [['pt', 'Português'], ['en', 'English']], Comum.idioma)}</div>`; };
  function cartaz(id, ir, nv, sup) { const r = rival(id); return `<div class="papel cartela"><small>${sup || t('proximo')}</small>${retrato(id)}<div><h2>${h(r.nome)}</h2><p>${h(r.tecnico)}</p><p class="fala">${h(r.fala)}</p><span class="fila">${[0, 3, 6].map((i) => bot(id, r.num[i], 38)).join('')}<em>${t('n' + nv)}</em></span></div><button class="acr verm grande" data-ir="${ir}">${t('campo')}</button></div>`; }
  function preJogo(dois) {
    const c = conf(), id = c.rival, r = rival(id);
    tela(topo(t(dois ? 'dois' : 'amistoso')) + `<div class="cols"><div class="album">${Times.RIVAIS.map((x) => `<button data-rival="${x.id}" aria-pressed="${x.id === id}">${retrato(x.id)}</button>`).join('')}</div><div class="papel cartela">${retrato(id, 'gr')}<div><h2>${h(r.nome)}</h2><p>${h(r.tecnico)}</p>${dois ? '' : `<p class="fala">${h(r.fala)}</p>`}<span class="fila">${[0, 2, 4, 6].map((i) => bot(id, r.num[i], 40)).join('')}</span></div>${dois ? `<h3>${t('assento')}</h3>${seg('frente', [[1, t('frente')], [0, t('lado')]], c.frente ? 1 : 0)}` : `<h3>${t('niveis')}</h3>${seg('nivel', [0, 1, 2, 3].map((n) => [n, t('n' + n)]), c.nivel)}`}<h3>${t('duracao')}</h3>${seg('lances', [28, 40, 56].map((n) => [n, t('d' + n)]), c.lances)}<details ${args.abre ? 'open' : ''}><summary>${t('maisOpcoes')}</summary><h3>${t('bolinha')}</h3>${seg('bola', [['bola', t('bola')], ['dado', t('dado')]], c.bola)}<h3>${t('bordas')}</h3>${seg('tabela', [[0, t('linha')], [1, t('tabela')]], c.tabela ? 1 : 0)}<h3>${t('chute')}</h3>${seg('avisar', [[1, t('avisado')], [0, t('livre')]], c.avisar ? 1 : 0)}</details><button class="acr verm grande" data-ir="${dois ? 'jogarDois' : 'jogarAmistoso'}">${t('campo')}</button></div></div>`, 'mad');
    raiz.querySelector('details').addEventListener('toggle', (e) => { args.abre = e.target.open; });
  }
  // ---- playing
  const base = (o) => ({ times: [meu(), rival(o.rival)], humanos: [true, false], nivel: 0, lances: 40, bola: 'bola', avisar: true, tabela: false, slot: E.uso, ...o });
  function entrar(c, salvo) { raiz.innerHTML = ''; raiz.className = ''; atual = 'jogo'; fecharFolha(); Jogo.comecar(c, salvo); }
  const joga = {
    amistoso: () => { const c = conf(); entrar(base({ modo: 'amistoso', rival: c.rival, nivel: c.nivel, lances: c.lances, bola: c.bola, avisar: c.avisar, tabela: c.tabela })); },
    dois: () => { const c = conf(); entrar(base({ modo: 'dois', rival: c.rival, humanos: [true, true], frente: c.frente, lances: c.lances, bola: c.bola, avisar: c.avisar, tabela: c.tabela, penaltis: true })); },
    copa: () => { const c = ls.ler('bl.copa'), j = c.f[c.r].find((x) => x.a === 'eu' || x.b === 'eu'); entrar(base({ modo: 'copa', rival: j.a === 'eu' ? j.b : j.a, nivel: c.r === 0 ? Math.max(0, c.nivel - 1) : c.nivel, penaltis: true })); },
    liga: () => { const l = ls.ler('bl.liga'); entrar(base({ modo: 'liga', rival: l.ordem[l.r], nivel: nivelLiga(l), comeca: l.r % 2 })); },
  };
  const nivelLiga = (l) => Math.max(0, Math.min(3, l.nivel + (l.r < 2 ? -1 : l.r === 6 ? 1 : 0)));
  function primeira() { const s = ls.ler('bl.partida', null); if (s) return entrar(s.cfg, s); if (!ls.ler('bl.jogos', 0)) return entrar(base({ modo: 'amistoso', rival: 'padaria', nivel: 0, lances: 28 })); ir('modos'); }
  // ---- cup and league
  const novoTorneio = (q) => { nivelF = conf().nivel; ir('novo', { q }, true); };
  function criar(q) {
    if (q === 'copa') { const v = [...Times.RIVAIS].sort((a, b) => a.forca - b.forca).map((r) => r.id), fr = Comum.embaralhar(v.slice(0, 3)), ft = Comum.embaralhar(v.slice(3)); ls.gravar('bl.copa', { nivel: nivelF, r: 0, fim: false, f: [[{ a: 'eu', b: fr[0] }, { a: fr[1], b: fr[2] }, { a: ft[0], b: ft[1] }, { a: ft[2], b: ft[3] }], [{}, {}], [{}]] }); ir('copa', {}, true); }
    else { ls.gravar('bl.liga', { nivel: nivelF, r: 0, fim: false, ordem: [...Times.RIVAIS].sort((a, b) => a.forca - b.forca).map((r) => r.id), jogos: [] }); ir('liga', {}, true); }
  }
  const poisson = (m) => { let k = 0, p = Math.random(); const l = Math.exp(-m); while (p > l && k < 7) { k++; p *= Math.random(); } return k; };
  const simular = (a, b) => { const x = Times.rival(a).forca, y = Times.rival(b).forca; return [poisson(1.5 + (x - y) * 0.35), poisson(1.5 + (y - x) * 0.35)]; };
  function fecharJogo(j, p, pen) { j.p = p; if (p[0] === p[1]) { j.pen = pen || (Math.random() < 0.5 ? [5, 4] : [3, 4]); j.v = j.pen[0] > j.pen[1] ? j.a : j.b; } else j.v = p[0] > p[1] ? j.a : j.b; }
  function andarCopa(res) {
    const c = ls.ler('bl.copa'); if (!c || c.fim) return; for (const j of c.f[c.r]) { if (j.a === 'eu') fecharJogo(j, res.placar, res.pen); else if (j.b === 'eu') fecharJogo(j, [res.placar[1], res.placar[0]], res.pen && [res.pen[1], res.pen[0]]); else fecharJogo(j, simular(j.a, j.b)); }
    const passou = c.f[c.r].some((j) => j.v === 'eu'); const semear = (r) => c.f[r].forEach((j, i) => { const k = c.f[r + 1][i >> 1]; if (i % 2) k.b = j.v; else k.a = j.v; });
    if (c.r === 2) { c.fim = true; c.ganhou = passou; } else { semear(c.r); if (passou) c.r++; else { while (c.r < 2) { c.r++; for (const j of c.f[c.r]) fecharJogo(j, simular(j.a, j.b)); if (c.r < 2) semear(c.r); } c.fim = true; c.ganhou = false; } }
    ls.gravar('bl.copa', c); return c;
  }
  function andarLiga(res) { // round robin by the circle method, my fixtures in order of strength
    const l = ls.ler('bl.liga'); if (!l || l.fim) return; l.jogos.push({ a: 'eu', b: l.ordem[l.r], p: res.placar }); const o = l.ordem, r = l.r, usados = new Set([o[r]]); for (let i = 1; i <= 3; i++) { const a = o[(r + i) % 7], b = o[(r - i + 7) % 7]; if (usados.has(a) || usados.has(b)) continue; l.jogos.push({ a, b, p: simular(a, b) }); } l.r++; if (l.r >= 7) l.fim = true; ls.gravar('bl.liga', l); return l;
  }
  function tabelaLiga(l) { const m = {}; for (const id of ['eu', ...l.ordem]) m[id] = { id, j: 0, v: 0, e: 0, d: 0, s: 0, g: 0, p: 0 }; for (const { a, b, p } of l.jogos) { const x = m[a], y = m[b]; x.j++; y.j++; x.s += p[0] - p[1]; y.s += p[1] - p[0]; x.g += p[0]; y.g += p[1]; if (p[0] > p[1]) { x.v++; y.d++; x.p += 3; } else if (p[0] < p[1]) { y.v++; x.d++; y.p += 3; } else { x.e++; y.e++; x.p++; y.p++; } } return Object.values(m).sort((a, b) => b.p - a.p || b.v - a.v || b.s - a.s || b.g - a.g || (a.id === 'eu' ? -1 : b.id === 'eu' ? 1 : 0)); }
  // ---- result
  let ultimo = null;
  function fimDeJogo(r) {
    const [a, b] = r.placar, q = a !== b ? (a > b ? 0 : 1) : r.pen ? (r.pen[0] > r.pen[1] ? 0 : 1) : -1; r.venceu = q; r.premio = [];
    const time = E.times[r.cfg.slot ?? E.uso]; if (time) { time.gols = time.gols || [0, 0, 0, 0, 0, 0, 0]; for (const g of r.stats.gols) if (g.t === 0 && g.n >= 0) time.gols[g.n]++; salvarE(); }
    const pr = premios(), dar = (k) => { if (!pr[k]) { pr[k] = 1; const f = k.startsWith('taca-') ? (x) => x.taca === k.slice(5) : (x) => x.de === k; r.premio.push(...Times.MATERIAIS.filter(f).map((x) => ['m', x.id]), ...Times.ANEIS.filter(f).map((x) => ['a', x.id]), ...Times.PADROES.filter(f).map((x) => ['p', x.id])); } };
    if (r.cfg.modo !== 'dois' && q === 0) dar(r.cfg.rival);
    if (r.cfg.modo === 'copa') { const c = andarCopa(r); if (c && c.ganhou) { r.taca = true; dar('taca-copa'); contarTaca('copa', c.nivel); } }
    if (r.cfg.modo === 'liga') { const l = andarLiga(r); if (l && l.fim && tabelaLiga(l)[0].id === 'eu') { r.taca = true; dar('taca-liga'); contarTaca('liga', l.nivel); } }
    ls.gravar('bl.premios', pr); ultimo = r; ir('fim', {}, true); if (q === 0 || (r.cfg.modo === 'dois' && q >= 0)) Som.vitoria(); else if (q === 1) Som.derrota(); else Som.premio(); if (r.premio.length) setTimeout(Som.premio, 1500);
  }
  const contarTaca = (q, n) => { const v = ls.ler('bl.tacas', {}); v[q + n] = (v[q + n] || 0) + 1; ls.gravar('bl.tacas', v); };
  function telaFim() {
    const r = ultimo; if (!r) return ir('inicio'); const dois = r.cfg.modo === 'dois', bom = r.venceu === 0 || (dois && r.venceu >= 0), T0 = r.cfg.times, tit = r.taca ? t('campeao') : r.venceu < 0 ? t('empate') : dois ? h(T0[r.venceu].nome) : t(r.venceu === 0 ? 'vitoria' : 'derrota');
    const gols = (q) => r.stats.gols.filter((g) => g.t === q).map((g) => `<li>${h(g.n >= 0 ? T0[q].nomes[g.n] || '#' + T0[q].num[g.n] : t('f_golcontra'))} <i>${g.m}'</i></li>`).join('');
    const pre = r.premio.map(([k, id]) => { const x = { ...Times.PADRAO(), ...(k === 'm' ? { material: id, c1: Times.rival(r.cfg.rival).c1 } : k === 'a' ? { anel: id } : { padrao: id, c2: '#1c3568', c3: '#efb32f' }) }; return [k + '_' + id, x]; });
    tela(`<img class="cartaz" src="arte/${bom ? 'vitoria' : 'derrota'}.webp" alt=""><div class="fimc"><h1 class="${bom ? 'bom' : ''}">${tit}</h1><div class="papel resu"><div class="pl"><span>${esc2(T0[0])}<b>${h(T0[0].nome)}</b></span><strong>${r.placar[0]}<i>x</i>${r.placar[1]}</strong><span>${esc2(T0[1])}<b>${h(T0[1].nome)}</b></span></div>${r.pen ? `<p class="pen">${r.pen[0]} x ${r.pen[1]} ${t('nosPen')}</p>` : ''}<div class="gs"><ul>${gols(0)}</ul><ul>${gols(1)}</ul></div><p class="st">${t('chutes')} <b>${r.stats.chutes[0]}</b> x <b>${r.stats.chutes[1]}</b></p>${pre.length ? `<div class="premio"><canvas></canvas><p><small>${t('ganhou')}</small><b>${t(pre[0][0])}</b></p><button class="acr petro" data-ir="oficina">${t('oficina')}</button></div>` : ''}</div><nav class="base"><button class="acr verm grande" data-ir="${r.cfg.modo === 'copa' ? 'copa' : r.cfg.modo === 'liga' ? 'liga' : dois ? 'jogarDois' : 'jogarAmistoso2'}">${t(r.cfg.modo === 'copa' || r.cfg.modo === 'liga' ? 'seguir' : 'denovo')}</button><button class="acr leite" data-ir="modos">${t('voltar')}</button></nav></div>`, 'inicio fim');
    raiz.querySelectorAll('.pl canvas').forEach((c, i) => { c.width = c.height = 120; const g = c.getContext('2d'); g.translate(60, 60); D.escudo(g, T0[i].escudo, 50, T0[i].nome); }); const cp = raiz.querySelector('.premio canvas'); if (cp) { cp.width = cp.height = 176; D.porBotao(cp.getContext('2d'), pre[0][1], 10, 76, 78, 66, 0, 1, true, 1); }
  }
  const esc2 = () => '<canvas></canvas>';

  // ---- workshop
  let giro = { a: -0.15, v: 0 }, rafO = 0, nBotao = 6;
  function amostras(lista, campo, c) { const T0 = E.times[E.uso]; return `<div class="amos">${lista.map((x) => { const ok = tem(x); return `<button data-op="${campo}" data-v="${x.id}" aria-pressed="${T0[campo] === x.id}" class="${ok ? '' : 'preso'}" aria-label="${x.id}"><canvas data-am="${campo}:${x.id}"></canvas></button>`; }).join('')}</div>`; }
  const paleta = (campo, v) => `<div class="cores">${Times.CORES.map((c) => `<button data-cor="${campo}" data-v="${c}" style="--c:${c}" aria-pressed="${v === c}" aria-label="${c}"></button>`).join('')}</div>`;
  function painelOficina() {
    const m = E.times[E.uso], e = m.escudo;
    if (aba === 'aba_mat') return `<h3>${t('material')}</h3>${amostras(Times.MATERIAIS, 'material')}<h3>${t('corBorda')}</h3>${paleta('c1', m.c1)}<h3>${t('anel')}</h3>${amostras(Times.ANEIS, 'anel')}`;
    if (aba === 'aba_miolo') return `<h3>${t('corMiolo')}</h3>${paleta('c2', m.c2)}<h3>${t('padrao')}</h3>${amostras(Times.PADROES, 'padrao')}<h3>${t('corDet')}</h3>${paleta('c3', m.c3)}<h3>${t('centro')}</h3>${seg('centro', [['num', t('num')], ['escudo', t('escudo')]], m.centro)}<h3>${t('numero')}</h3>${seg('letra', [['redonda', t('letra1')], ['reta', t('letra0')]], m.letra)}`;
    if (aba === 'aba_escudo') return `<h3>${t('formaE')}</h3>${amEsc('forma', Times.FORMAS)}<h3>${t('divisao')}</h3>${amEsc('div', Times.DIVISOES)}<h3>${t('simbolo')}</h3>${amEsc('simb', Times.SIMBOLOS)}<h3>${t('corA')}</h3>${paleta('e.a', e.a)}<h3>${t('corB')}</h3>${paleta('e.b', e.b)}<h3>${t('corC')}</h3>${paleta('e.c', e.c)}`;
    if (aba === 'aba_elenco') return `<ol class="elenco">${m.num.map((n, i) => `<li><button data-bi="${i}" aria-pressed="${i === nBotao}">${bot('slot' + E.uso, n, 48)}</button><input class="nu" inputmode="numeric" maxlength="2" value="${n}" data-num="${i}" aria-label="${t('numero')}"><input maxlength="14" value="${h(m.nomes[i] || '')}" data-nome="${i}" aria-label="${t('aba_elenco')} ${i + 1}"><small>${golsTxt((m.gols || [])[i] || 0)}</small></li>`).join('')}</ol>`;
    return `<h3>${t('formacao')}</h3><div class="taticas">${Object.keys(R.FORMACOES).map((f) => `<button data-op="form" data-v="${f}" aria-pressed="${m.form === f}"><canvas data-fo="${f}"></canvas><b>${f}</b></button>`).join('')}</div>`;
  }
  const golsTxt = (n) => (n === 0 ? t('semGols') : n === 1 ? t('golDele') : t('golsDele', { n }));
  const amEsc = (campo, l) => `<div class="amos">${l.map((x) => `<button data-e="${campo}" data-v="${x}" aria-pressed="${E.times[E.uso].escudo[campo] === x}" aria-label="${x}"><canvas data-ae="${campo}:${x}"></canvas></button>`).join('')}</div>`;
  function pintarAmostras() {
    const m = E.times[E.uso]; raiz.querySelectorAll('canvas[data-am]').forEach((c) => { const [k, v] = c.dataset.am.split(':'); c.width = c.height = 128; D.porBotao(c.getContext('2d'), { ...m, [k]: v, centro: 'num' }, k === 'padrao' ? '' : k === 'material' ? '' : '', 58, 58, 48, 0, 1, true, 1); });
    raiz.querySelectorAll('canvas[data-ae]').forEach((c) => { const [k, v] = c.dataset.ae.split(':'); c.width = c.height = 112; const g = c.getContext('2d'); g.translate(56, 56); D.escudo(g, { ...m.escudo, [k]: v }, 46, m.nome || t('seuTime')); });
    raiz.querySelectorAll('canvas[data-fo]').forEach((c) => { c.width = 150; c.height = 118; const g = c.getContext('2d'); g.fillStyle = '#4f7f4a'; g.fillRect(0, 0, 150, 118); g.strokeStyle = 'rgba(250,246,226,.8)'; g.lineWidth = 2; g.strokeRect(5, 4, 140, 109); g.beginPath(); g.arc(75, 4, 22, 0, Math.PI); g.moveTo(45, 113); g.lineTo(45, 92); g.lineTo(105, 92); g.lineTo(105, 113); g.stroke(); R.FORMACOES[c.dataset.fo].forEach(([x, y], i) => D.porBotao(g, m, '', 5 + x * 140, 113 - y * 218, 8.5, 0, 1, true, 2)); });
    raiz.querySelectorAll('canvas[data-bot]').forEach(pintarBot);
  }
  function oficina() {
    const m = E.times[E.uso]; tela(topo(t('oficina'), `<button class="redondo" data-ir="sortear" aria-label="${t('sortear')}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h3.5l9 10H21M3 17h3.5l2.6-2.9M13 9.6 15.5 7H21M18.5 4 21.5 7l-3 3M18.5 14l3 3-3 3"/></svg></button>`)
      + `<div class="banco"><div class="vitrine"><canvas id="grande"></canvas><input id="nomeT" maxlength="20" value="${h(m.nome)}" placeholder="${h(t('seuTime'))}" aria-label="${t('nomeTime')}"><div class="estojo" aria-label="${t('estojo')}">${E.times.map((x, i) => `<button data-slot="${i}" aria-pressed="${i === E.uso}">${bot('slot' + i, x.num[6], 44)}</button>`).join('')}${E.times.length < 6 ? '<button data-slot="novo" aria-label="+"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>' : ''}</div></div><div class="gaveta"><nav class="abas">${['aba_mat', 'aba_miolo', 'aba_escudo', 'aba_elenco', 'aba_tatica'].map((a) => `<button data-aba="${a}" aria-pressed="${a === aba}">${t(a)}</button>`).join('')}</nav><div class="papel ferr">${painelOficina()}</div></div></div>`, 'ofi'); pintarAmostras(); girar();
  }
  function refazer(tudo) { salvarE(); if (tudo) { const y = raiz.querySelector('.ferr')?.scrollTop || 0; oficina(); const f = raiz.querySelector('.ferr'); if (f) f.scrollTop = y; } else { const f = raiz.querySelector('.ferr'), y = f.scrollTop; f.innerHTML = painelOficina(); f.scrollTop = y; pintarAmostras(); } acordarG(); }
  function pintarGrande() { const c = raiz.querySelector('#grande'); if (!c) return false; const w = c.clientWidth, H = c.clientHeight, e = Math.min(devicePixelRatio || 1, 2); if (!w) return true; if (c.width !== Math.round(w * e)) { c.width = Math.round(w * e); c.height = Math.round(H * e); } const g = c.getContext('2d'), m = E.times[E.uso]; g.setTransform(e, 0, 0, e, 0, 0); g.clearRect(0, 0, w, H); const r = Math.min(w * 0.36, H * 0.36); D.porBotao(g, { ...m, nome: m.nome || t('seuTime') }, m.num[nBotao], w * 0.46, H * 0.44, r, giro.a, 1, true, e); return true; }
  function girar() { cancelAnimationFrame(rafO); let a = performance.now(); const f = (n) => { const dt = Math.min(0.04, (n - a) / 1000); a = n; giro.a += giro.v * dt; giro.v *= Math.exp(-dt * 1.6); if (pintarGrande() && Math.abs(giro.v) > 0.02) rafO = requestAnimationFrame(f); else rafO = 0; }; rafO = requestAnimationFrame(f); }
  const acordarG = () => { giro.v = Math.max(giro.v, 1.6); if (Comum.calmo()) giro.v = 0; girar(); };
  function sortear() { const m = E.times[E.uso], s = (l) => l[Math.floor(Math.random() * l.length)], ok = (l) => l.filter(tem).map((x) => x.id); m.c1 = s(Times.CORES); do m.c2 = s(Times.CORES); while (m.c2 === m.c1); do m.c3 = s(Times.CORES); while (m.c3 === m.c2 || m.c3 === m.c1); m.material = s(ok(Times.MATERIAIS)); m.anel = s(ok(Times.ANEIS)); m.padrao = s(ok(Times.PADROES)); m.letra = s(Times.LETRAS); m.escudo = { forma: s(Times.FORMAS), div: s(Times.DIVISOES), simb: s(Times.SIMBOLOS.slice(0, -1)), a: m.c1, b: m.c2, c: m.c3 }; giro.v = 9; refazer(true); }

  // ---- navigation
  function ir(n, a = {}, troca) { cancelAnimationFrame(rafO); rafO = 0; if (atual === 'oficina' && n !== 'oficina') salvarE(); atual = n; args = a; T[n](); window.Casca?.cor?.(n === 'inicio' ? '#5a3a24' : '#3a2015'); }
  const paiDe = { modos: 'inicio', oficina: 'inicio', ajustes: 'inicio', ajuda: 'ajustes', amistoso: 'modos', dois: 'modos', copa: 'modos', liga: 'modos', novo: 'modos', desafios: 'modos', fim: 'modos' };
  function voltar() { if (!folha.hidden) { if (folha.dataset.tipo === 'pausa') retomar(); else fecharFolha(); return true; } if (Jogo.ativo) { pausa(); return true; } if (paiDe[atual]) { const vf = atual === 'oficina' && args.de; ir(vf || paiDe[atual]); return true; } return false; }
  function fecharFolha() { folha.hidden = true; folha.innerHTML = ''; }
  function pausa() { if (!folha.hidden) return; Jogo.pausar(true); folha.dataset.tipo = 'pausa'; folha.hidden = false; folha.innerHTML = `<div class="cx"><h1>${t('pausa')}</h1>${ajustesHtml()}<button class="acr verm grande" data-ir="continuarJogo">${t('retomarJogo')}</button><div class="dupla"><button class="acr leite" data-ir="regras">${t('ajuda')}</button><button class="acr petro" data-ir="sairJogo">${t('desistir')}</button></div></div>`; }
  function retomar() { fecharFolha(); Jogo.pausar(false); }
  let apagando = 0;
  const acoes = {
    voltar, jogar: primeira, retomar: () => { const s = ls.ler('bl.partida', null); if (s) entrar(s.cfg, s); }, jogarAmistoso: joga.amistoso, jogarAmistoso2: () => entrar({ ...ultimo.cfg, times: [meu(), rival(ultimo.cfg.rival)] }), jogarDois: joga.dois, jogarCopa: joga.copa, jogarLiga: joga.liga,
    novaCopa: () => novoTorneio('copa'), novaLiga: () => novoTorneio('liga'), criar: () => criar(args.q), sortear, continuarJogo: retomar, oficina: () => ir('oficina', { de: atual === 'fim' ? 'fim' : null }),
    sairJogo: () => { const des = Jogo.cfg.modo === 'desafio'; fecharFolha(); Jogo.sair(); ir(des ? 'desafios' : 'inicio'); }, regras: () => { folha.innerHTML = `<div class="cx"><h1>${t('ajuda')}</h1><ol class="papel regras">${[1, 2, 3, 4, 5, 6].map((n) => `<li>${t('r' + n)}</li>`).join('')}</ol><button class="acr verm grande" data-ir="continuarJogo">${t('retomarJogo')}</button></div>`; },
    apagar: (b) => { if (Date.now() - apagando < 3000) { for (const k of ['partida', 'jogos', 'dicas', 'estojo', 'premios', 'copa', 'liga', 'tacas', 'desafios', 'conf', 'pref']) ls.gravar('bl.' + k, null); E = est(); ir('inicio'); } else { apagando = Date.now(); b.textContent = t('apagarC'); } },
  };
  function aviso(b, x) { const r = x.de ? t('travado', { t: rival(x.de).nome }) : t('travadoTaca', { t: t(x.taca === 'copa' ? 'copa' : 'liga') }); let a = raiz.querySelector('.avisinho'); if (!a) { a = document.createElement('div'); a.className = 'avisinho'; raiz.append(a); } a.textContent = r; a.classList.remove('vem'); void a.offsetWidth; a.classList.add('vem'); }
  function clique(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; Som.toque(); Comum.vibrar(8, 60);
    if (d.ir) { if (acoes[d.ir]) acoes[d.ir](b); else ir(d.ir); return; }
    const s = b.closest('[data-seg]'); if (s) { escolher(s.dataset.seg, d.v); s.querySelectorAll('button').forEach((x) => x.setAttribute('aria-checked', x === b)); return; }
    if (d.rival) { setConf({ rival: d.rival }); ir(atual, args); return; } if (d.des) { entrar(base({ modo: 'desafio', desafio: +d.des, rival: 'relojoaria', nivel: 0 })); return; }
    const m = E.times[E.uso]; if (d.aba) { aba = d.aba; raiz.querySelectorAll('.abas button').forEach((x) => x.setAttribute('aria-pressed', x === b)); refazer(); raiz.querySelector('.ferr').scrollTop = 0; return; }
    if (d.op) { const l = { material: Times.MATERIAIS, anel: Times.ANEIS, padrao: Times.PADROES }[d.op], x = l && l.find((q) => q.id === d.v); if (x && !tem(x)) { aviso(b, x); return; } m[d.op] = d.v; refazer(); } else if (d.cor) { if (d.cor.startsWith('e.')) m.escudo[d.cor[2]] = d.v; else m[d.cor] = d.v; refazer(); } else if (d.e) { m.escudo[d.e] = d.v; refazer(); }
    else if (d.slot) { if (d.slot === 'novo') { E.times.push(novoTime()); E.uso = E.times.length - 1; salvarE(); sortear(); } else { E.uso = +d.slot; refazer(true); } } else if (d.bi) { nBotao = +d.bi; refazer(); }
  }
  function escolher(q, v) {
    const p = ls.ler('bl.pref', {}); if (q === 'som') Comum.mutar(v === '0'); else if (q === 'vibrar') ls.gravar('bl.pref', { ...p, vibrar: v === '1' }); else if (q === 'mira') ls.gravar('bl.pref', { ...p, mira: v });
    else if (q === 'idioma') { Comum.trocarIdioma(v, 'bl.idioma'); if (Jogo.ativo) { const c = Jogo.cfg; if (!c.humanos[1] || c.rival) c.times[1] = rival(c.rival); if (!E.times[c.slot]?.nome) c.times[0] = meu(); Jogo.painel(); folha.hidden = true; pausa(); } else ir(atual, args); } else if (q === 'nivelF') nivelF = +v; else if (q === 'centro' || q === 'letra') { E.times[E.uso][q] = v; refazer(); } else setConf({ [q]: ['bola'].includes(q) ? v : ['tabela', 'avisar', 'frente'].includes(q) ? v === '1' : +v });
  }
  raiz.addEventListener('click', clique); folha.addEventListener('click', clique);
  raiz.addEventListener('input', (e) => { const i = e.target, m = E.times[E.uso]; if (i.id === 'nomeT') m.nome = i.value; else if (i.dataset.nome) m.nomes[+i.dataset.nome] = i.value; else if (i.dataset.num) { const v = i.value.replace(/\D/g, '').slice(0, 2); m.num[+i.dataset.num] = v === '' ? 0 : +v; i.parentNode.querySelectorAll('canvas').forEach((c) => { c.dataset.n = m.num[+i.dataset.num]; pintarBot(c); }); } salvarE(); acordarG(); });
  let gx = null; raiz.addEventListener('pointerdown', (e) => { if (e.target.id === 'grande') { gx = e.clientX; giro.v = 0; } }); addEventListener('pointermove', (e) => { if (gx != null) { const d = e.clientX - gx; gx = e.clientX; giro.a += d * 0.012; giro.v = d * 0.5; girar(); } }); addEventListener('pointerup', () => { gx = null; });
  addEventListener('resize', () => { if (atual === 'oficina') pintarGrande(); }); addEventListener('keydown', (e) => { if (e.key === 'Escape') voltar(); });
  // ---- start
  Comum.usarTextos(TEXTOS, 'bl.idioma'); E = est();
  window.voltar = voltar; window.pausar = () => { if (Jogo.ativo) pausa(); }; window.retomar = () => {};
  document.fonts.ready.then(() => Promise.all([document.fonts.load('20px Shrikhand'), document.fonts.load('700 20px "Barlow Condensed"')])).then(() => { D.limpar(); if (!Jogo.ativo) ir(atual, args); }).catch(() => {});
  ir('inicio');
  return { ir, pausa, fimDeJogo, get E() { return E; } };
})();
