// Screens, touch, tasks and saving.
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s), { t, ls } = Comum, { W, H } = Regras, lim = Regras.lim, ale = (a, b) => a + Math.random() * (b - a);
  Comum.usarTextos(TEXTOS);
  const FERR = { lixo: 'saco', folhas: 'vassoura', teias: 'espanador', parede: 'pano', vidro: 'rodo', chao: 'esfregao', pintar: 'rolo' };
  let dados = ls.ler('dd-1', { lugares: {}, visto: {} }), tela = 'inicio', S = null, L = null, est = null, ui = null, cx = null, laco = 0, antes = 0, sujaT = 0;
  const palco = $('#palco');
  const guardarJa = () => { if (S && est) { for (const z in S.grade) if (z !== 'pintar' && !est.feito[z]) est.parcial[z] = S.grade[z].texto(); } ls.gravar('dd-1', { ...dados, lugares: Object.fromEntries(Object.entries(dados.lugares).map(([k, e]) => [k, { ...e, itens: e.itens.map(({ id, uid, x, y, m, v, on, pai }) => ({ id, uid, x: Math.round(x), y: Math.round(y), m, v, on, pai })) }])) }); };
  const guardar = () => { clearTimeout(sujaT); sujaT = setTimeout(guardarJa, 500); };
  const veu = (f) => { $('#veu').classList.add('sim'); setTimeout(async () => { try { await f(); } finally { setTimeout(() => $('#veu').classList.remove('sim'), 60); } }, 380); };
  function mostrar(id) { tela = id; for (const m of ['inicio', 'mapa', 'lugar']) $('#' + m).hidden = m !== id; }

  // ================= cover
  const pc = $('#poeira'); let gp = null, pw = 0, ph = 0; const graos = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: ale(1, 3.2), f: ale(0, 9), v: ale(0.006, 0.02) }));
  gp = Comum.tela(pc, (w, h) => { pw = w; ph = h; });
  function poeira(dt, tt) { gp.clearRect(0, 0, pw, ph); gp.fillStyle = '#fff2c9'; for (const p of graos) { p.y = (p.y + p.v * dt) % 1; p.x = (p.x + Math.sin(tt * 0.4 + p.f) * 0.0003 + 1) % 1; gp.globalAlpha = 0.5 * (0.5 + 0.5 * Math.sin(tt + p.f)); gp.beginPath(); gp.arc(p.x * pw, p.y * ph, p.r, 0, 7); gp.fill(); } }

  // ================= street
  async function mapa() {
    const i = await Motor.carregar('mapa'); mostrar('mapa'); if (!i) return; const c = $('#mapaC'), r = c.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), w = r.width, h = r.height; c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k);
    const e = Math.max(h / i.height, Math.min(w / i.width, h / i.height * 1.25)), iw = i.width * e, ih = i.height * e, ox = (w - iw) / 2, oy = (h - ih) / 2; g.filter = 'blur(18px)'; const f = Math.max(w / i.width, h / i.height) * 1.1; g.drawImage(i, (w - i.width * f) / 2, (h - i.height * f) / 2, i.width * f, i.height * f); g.filter = 'none';
    if (iw < w - 1) { g.fillStyle = '#1d2f2a55'; g.fillRect(0, 0, w, h); } g.drawImage(i, ox, oy, iw, ih);
    // what is still asleep stays grey; finished places bring the colour back around them
    const s = document.createElement('canvas'); s.width = c.width; s.height = c.height; const q = s.getContext('2d'); q.scale(k, k); const prontos = LUGARES.filter((l) => dados.lugares[l.id]?.pronto).length;
    if (prontos < 8) { q.filter = 'grayscale(.62) brightness(.82) contrast(.85)'; q.drawImage(i, ox, oy, iw, ih); q.filter = 'none'; q.fillStyle = 'rgba(84,108,134,.3)'; q.fillRect(ox, oy, iw, ih); q.globalCompositeOperation = 'destination-out'; LUGARES.forEach((l, n) => { const [x, y] = MASC.ruas[l.id], feito = dados.lugares[l.id]?.pronto, R = (feito ? 0.3 : Regras.aberto(LUGARES, dados.lugares, n) ? 0.14 : 0) * ih; if (!R) return; const X = ox + x * iw, Y = oy + y * ih, gr = q.createRadialGradient(X, Y, R * 0.25, X, Y, R); gr.addColorStop(0, feito ? '#000' : '#000b'); gr.addColorStop(1, '#0000'); q.fillStyle = gr; q.fillRect(X - R, Y - R, R * 2, R * 2); }); g.drawImage(s, 0, 0, w, h); }
    const d = $('#portas'); d.replaceChildren(); const vez = LUGARES.findIndex((l) => !dados.lugares[l.id]?.pronto);
    LUGARES.forEach((l, n) => { const b = document.createElement('button'), ab = Regras.aberto(LUGARES, dados.lugares, n), [x, y] = MASC.ruas[l.id]; b.className = 'porta' + (dados.lugares[l.id]?.pronto ? ' feita' : n === vez ? ' vez' : '') + (ab ? '' : ' fechada'); b.disabled = !ab; b.dataset.id = l.id; const nome = document.createElement('b'); nome.textContent = t(l.id); b.append(nome, document.createElement('em')); d.append(b); const m = (b.offsetWidth || 64) / 2 + 6; b.style.left = lim(ox + x * iw, m, w - m) + 'px'; b.style.top = lim(oy + y * ih, 90, h - 44) + 'px'; b.onclick = () => { Som.toque(); Comum.vibrar(10); veu(() => entrar(l.id)); }; });
    Som.ambiente({ som: 'jardim', raiz: 196, modo: 'maior' }); Som.abrir(0.75); Som.vida(0.45);
  }

  // ================= place: opening
  function novoEstado(l) { return { feito: {}, parcial: {}, itens: [], caixas: l.caixas.map(() => false), n: 1, cor: null, papel: 'liso', bilhete: false, pronto: false, janela: false, lixo: [], folhas: [], teias: [] }; }
  async function entrar(id) {
    L = LUGARES.find((l) => l.id === id); est = dados.lugares[id] ||= novoEstado(L); mostrar('lugar'); medir(); S = await Motor.abrir(L, est); const m = S.m, p = S.p, v = Motor.V.vis, r = Comum.sorte(id.length * 31 + id.charCodeAt(1));
    ui = { ferr: null, ajuda: null, torce: null, sujo: 0, toque: null, parado: 0, demo: 0, sel: null, modo: 'limpar', cor: 1, papel: 'liso', tray: '', camada: 0 };
    ui.depois = depois;
    for (const z of ['parede', 'vidro', 'chao']) if (L.tarefas.includes(z) && !est.feito[z]) Motor.sujar(z, est.parcial[z] ? Regras.lerBits(est.parcial[z]) : null);
    const ch = (y, marg) => { const [a, b] = Regras.chaoX(p, y); return [Math.max(a, v[0]) + marg, Math.min(b, v[1]) - marg]; };
    S.saco = { x: v[1] - 105, y: v[3] - 22, some: L.tarefas.some((q) => (q === 'lixo' || q === 'folhas') && !est.feito[q]) ? 1 : 0 };
    const espalhar = (n, marg, tipos) => Array.from({ length: n }, (_, i) => { const y = p.yb + 40 + (v[3] - p.yb - 90) * Math.pow((i + r()) / n, 0.9), [a, b] = ch(y, marg); let x = a + (b - a) * r(); if (y > v[3] - 230 && x > v[1] - 270) x = v[0] + 60 + r() * Math.max(60, v[1] - v[0] - 380); return { x, y, a: r() * 6, n: (i * 5 + (r() * 3 | 0)) % tipos, vx: 0, vy: 0, i }; });
    if (L.tarefas.includes('lixo') && !est.feito.lixo) S.lixo = espalhar(L.nLixo, 46, 9).filter((b) => !est.lixo.includes(b.i)).map((b) => ({ ...b, h: 0.3 }));
    if (L.tarefas.includes('folhas') && !est.feito.folhas) S.folhas = espalhar(L.nFolhas, 24, 9).filter((b) => !est.folhas.includes(b.i)).map((b) => ({ ...b, h: 0.2 + r() * 0.07 }));
    if (L.tarefas.includes('teias') && !est.feito.teias) S.teias = m.teias.slice(0, L.teias).map((w, i) => ({ x: lim(w[0], v[0], v[1]), y: Math.max(w[1], v[2]), a: w[2], r: w[3], vida: 1, i })).filter((w) => !est.teias.includes(w.i));
    S.papel = [lim(m.bilhete[0], v[0] + 70, v[1] - 70), m.bilhete[1], false]; S.luz = est.feito.vidro && !L.noite ? 1 : 0; S.frio = alvoFrio();
    Som.ambiente(L); Som.abrir(est.janela ? 1 : est.feito.vidro ? 0.6 : L.noite ? 0.5 : 0.12); Som.vida(est.pronto ? 0.85 : 0.15 + 0.4 * Regras.progresso(L.tarefas, est.feito));
    if (!est.fotoA && !Object.keys(est.feito).length) { est.fotoA = 1; const f = Motor.foto({ frio: 1, quente: 0, luz: 0, semSaco: 1 }); if (f) ls.gravar('dd-a-' + id, f); }
    seguir(true); guardar(); acordar();
  }
  const alvoFrio = () => est.pronto ? 0 : 1 - 0.5 * Regras.progresso(L.tarefas, est.feito);
  function medir() { const r = $('#quadro').getBoundingClientRect(); if (!r.width) return; const k = Math.min(devicePixelRatio || 1, 2); palco.width = Math.round(r.width * k); palco.height = Math.round(r.height * k); cx = palco.getContext('2d', { alpha: false }); Motor.enquadrar(r.width, r.height, k); }
  let remedir = 0; addEventListener('resize', () => { clearTimeout(remedir); remedir = setTimeout(() => { if (tela === 'mapa') mapa(); if (tela === 'lugar' && S) { guardarJa(); const id = L.id; entrar(id); } }, 180); });
  function sairLugar() { if (!S) return; Som.parar(); if (est.pronto) tirarFoto(); guardarJa(); veu(async () => { Motor.fechar(); S = null; ui = null; document.body.classList.remove('calada'); $('#luzB').hidden = $('#tintas').hidden = $('#mexer').hidden = true; await mapa(); }); }
  function tirarFoto() { const f = Motor.foto({ frio: 0, quente: 1, luz: L.noite ? 0.6 : 1, semSaco: 1 }); if (f) ls.gravar('dd-d-' + L.id, f); return f; }

  // ================= tasks and tray
  function seguir(calado) {
    const q = Regras.proxima(L.tarefas, est.feito); if (!q) { ui.ferr = null; ui.modo = 'arrumar'; $('#tintas').hidden = true; S.saco.some = 0; if (!calado || !S.caixas) porCaixas(); bandeja(); return; }
    ui.modo = 'limpar'; pegar(q, true);
  }
  function pegar(f, calado) {
    if (est.feito[f] && f !== 'pintar') return; if (f === 'pintar' && L.tarefas.includes('parede') && !est.feito.parede) { Som.toque(); f = 'parede'; } ui.ferr = f; ui.parado = 0; ui.demo = 0; ui.ajuda = null; if (!calado) { Som.ferramenta(); Comum.vibrar(8); }
    const pt = f === 'pintar'; $('#tintas').hidden = !pt; if (pt) { S.grade.pintar ||= new Regras.Grade(Motor.visivel('parede')); if (!S.tinta || ui.novaCor) escolherCor(ui.cor, ui.papel, true); tintas(); dica(t('dicaPintar')); } if (f === 'lixo') dica(t('dicaLixo')); bandeja();
  }
  function bandeja() {
    const b = $('#bandeja'); if (ui.modo === 'arrumar') return prateleira(b); b.replaceChildren();
    for (const f of L.tarefas) { if (est.feito[f]) continue; const e = document.createElement('button'); e.className = 'fer' + (f === ui.ferr ? ' sel' : '') + (est.feito[f] ? ' fim' : ''); e.dataset.f = f; e.innerHTML = `<img src="arte/${FERR[f]}.webp" alt=""><span>${t(f)}</span><u></u>`; e.disabled = !!est.feito[f]; e.onclick = () => pegar(f); b.append(e); }
    const e = document.createElement('button'); e.className = 'fer'; e.id = 'baldeB'; e.innerHTML = `<img src="arte/balde.webp" alt=""><span>${t('torcer')}</span><u></u>`; e.onclick = torcer; if (L.tarefas.some((f) => (f === 'chao' || f === 'parede') && !est.feito[f])) b.append(e); medidores(); b.querySelector('.sel')?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }
  const parte = (f) => est.feito[f] ? 1 : f === 'lixo' ? 1 - S.lixo.filter((b) => !b.fim).length / L.nLixo : f === 'folhas' ? 1 - S.folhas.filter((b) => !b.fim).length / L.nFolhas : f === 'teias' ? 1 - S.teias.filter((w) => w.vida > 0).length / L.teias : S.grade[f]?.parte ?? 0;
  function medidores() { for (const e of document.querySelectorAll('.fer[data-f]')) e.querySelector('u').style.setProperty('--q', Math.min(1, parte(e.dataset.f) / 0.96)); const b = $('#baldeB'); if (b) { b.querySelector('u').style.setProperty('--q', ui.sujo); b.classList.toggle('pede', ui.sujo > 0.8); } }
  function torcer() { if (ui.torce || !S) return; ui.torce = { t: 0, sujo: ui.sujo, nome: ui.ferr === 'chao' ? 'esfregao' : 'pano' }; ui.sujo = 0; Som.torcer(); Comum.vibrar(40, 60); setTimeout(() => Comum.vibrar(30, 90), 260); medidores(); }
  let dicaT = 0; function dica(s, ms = 3200) { const d = $('#dica'); d.textContent = s; d.classList.add('ver'); clearTimeout(dicaT); dicaT = setTimeout(() => d.classList.remove('ver'), ms); }

  function concluir(f) {
    if (est.feito[f]) return; est.feito[f] = true; delete est.parcial[f]; toque = null; Som.parar(); Som.pronto(); Comum.vibrar(35, 120); ui.ajuda = null;
    if (f === 'parede' || f === 'vidro' || f === 'chao') { const g = S.grade[f]; for (let k = 0, n = 0; k < 4000 && n < 26; k++) { const x = Math.random() * W, y = Math.random() * H; if (g.dentro(x, y)) { Motor.solta('brilho', x, y, 1, { v: 12, r: 11, d: 1.1 }); n++; } } Motor.limparTudo(f); }
    if (f === 'pintar') { est.cor = ui.modo === 'arrumar' || S.viva ? L.cores[ui.cor] : est.cor; est.papel = ui.papel; if (S.tinta) S.viva = S.tinta; for (let i = 0; i < 18; i++) Motor.solta('brilho', ale(120, 650), ale(200, 740), 1, { v: 12, r: 10, d: 1.1 }); }
    if (f === 'vidro') { Som.abrir(0.6); }
    if ((f === 'lixo' || f === 'folhas') && !L.tarefas.some((q) => (q === 'lixo' || q === 'folhas') && !est.feito[q])) S.sacoSai = 0.01;
    Som.vida(0.15 + 0.4 * Regras.progresso(L.tarefas, est.feito)); medidores(); guardar(); const s = S; setTimeout(() => { if (S === s) seguir(); }, 650);
  }

  // ---- paint
  function escolherCor(i, papel, calado) { ui.cor = i; ui.papel = papel; ui.novaCor = false; S.tinta = Motor.parede(L.cores[i], papel); if (S.grade.pintar && !calado) S.grade.pintar = new Regras.Grade(Motor.visivel('parede')); }
  function tintas() {
    const c = $('#cores'), p = $('#papeis'); c.replaceChildren(); p.replaceChildren(); L.cores.forEach((cor, i) => { const b = document.createElement('button'); b.className = i === ui.cor ? 'sel' : ''; b.innerHTML = `<i style="--c:${cor}"></i>`; b.ariaLabel = cor; b.onclick = () => { Som.bolha(); Comum.vibrar(8); escolherCor(i, ui.papel); tintas(); }; c.append(b); });
    PAPEIS.forEach((q) => { const b = document.createElement('button'), m = document.createElement('canvas'); m.width = m.height = 72; const g = m.getContext('2d'); g.fillStyle = L.cores[ui.cor]; g.fillRect(0, 0, 72, 72); const pd = Motor.padrao(q); if (pd) { g.globalAlpha = 0.34; g.drawImage(pd, 0, 0, 72, 72); } b.className = q === ui.papel ? 'sel' : ''; b.ariaLabel = q; b.append(m); b.onclick = () => { Som.pagina(); Comum.vibrar(8); escolherCor(ui.cor, q); tintas(); }; p.append(b); });
    $('#manter').onclick = () => { $('#tintas').hidden = true; S.viva = est.cor ? Motor.parede(est.cor, est.papel) : null; delete S.grade.pintar; S.tinta = S.viva; if (ui.modo === 'arrumar') { ui.ferr = null; bandeja(); return; } est.feito.pintar = true; Som.pronto(); guardar(); seguir(); };
  }

  // ================= furnishing
  function porCaixas() { const v = Motor.V.vis, y = S.p.yb + (v[3] - S.p.yb) * 0.52; S.caixas = est.caixas.map((ab, i) => ({ x: v[0] + (v[1] - v[0]) * (0.2 + i * 0.3), y: y + (i === 1 ? 46 : 0), some: ab ? 0 : 1, pulo: 0, i })).filter((b) => b.some); if (S.caixas.length) dica(t('abraCaixas'), 4000); }
  function disponiveis() {
    const n = new Map(), tem = (id, k = 1) => n.set(id, (n.get(id) || 0) + k); if (ui.deposito) { for (const l of LUGARES) if (dados.lugares[l.id]?.pronto) l.caixas.flat().forEach((id) => n.set(id, 9)); return n; }
    L.caixas.forEach((c, i) => { if (est.caixas[i]) c.forEach((id) => tem(id)); }); est.itens.forEach((i) => { if (n.has(i.id)) tem(i.id, -1); }); return n;
  }
  function prateleira(b) {
    const rol = b.scrollLeft, topo = b.scrollTop; b.replaceChildren(); const lado = (id, im, nome, f, sel) => { const e = document.createElement('button'); e.className = 'lado' + (sel ? ' sel' : ''); e.id = id; e.innerHTML = `<img src="arte/${im}.webp" alt=""><span>${t(nome)}</span>`; e.onclick = f; b.append(e); };
    if (L.cores && est.caixas.some(Boolean)) lado('repintarB', 'rolo', 'repintar', () => { if (ui.ferr === 'pintar') return $('#manter').click(); ui.novaCor = true; S.grade.pintar = null; ui.sel = null; pegar('pintar'); }, ui.ferr === 'pintar');
    if (est.pronto) lado('depositoB', 'caixa', 'deposito', () => { ui.deposito = !ui.deposito; Som.caixa(); bandeja(); }, ui.deposito);
    let ha = 0; for (const [id, q] of disponiveis()) { if (q < 1) continue; ha++; const e = document.createElement('div'); e.className = 'coisa'; e.dataset.id = id; if (OBJ[id].desenho) { const c = document.createElement('canvas'); c.width = 220; c.height = 40; e.append(c); Motor.miniatura(id, c); } else e.innerHTML = `<img src="arte/${id}.webp" alt="" draggable="false">`; if (q > 1 && q < 9) { const s = document.createElement('small'); s.textContent = q; e.append(s); } e.onpointerdown = (ev) => puxar(ev, id, e); b.append(e); }
    if (!ha && !est.caixas.some(Boolean)) { const p = document.createElement('p'); p.className = 'espera'; p.textContent = t('abraCaixas'); b.append(p); } b.scrollLeft = rol; b.scrollTop = topo; luzBotao();
  }
  function luzBotao() { const pode = ui.modo === 'arrumar' && !est.pronto && !ui.final && est.itens.length >= Math.min(5, L.caixas.flat().length) && ui.ferr !== 'pintar' && !ui.sel; const b = $('#luzB'); if (pode && b.hidden && !ui.avisou) { ui.avisou = 1; Som.estrela(); } b.textContent = t(L.noite ? 'abrirNoite' : 'abrirLuz'); b.hidden = !pode; }
  /** a drag that starts in the tray: sideways scrolls, upwards takes the thing out */
  function puxar(ev, id, el) {
    if (ev.button) return; const x0 = ev.clientX, y0 = ev.clientY, deitado = $('#bandeja').clientHeight > $('#bandeja').clientWidth, pid = ev.pointerId; let pego = false;
    const mover = (e) => { if (e.pointerId !== pid) return; const dx = e.clientX - x0, dy = e.clientY - y0, sai = deitado ? -dx : -dy, corre = deitado ? Math.abs(dy) : Math.abs(dx); if (!pego && sai > 9 && sai > corre * 0.7) { pego = true; tirar(id, e); } if (pego) { e.preventDefault(); arrastar(e); } };
    const fim = (e) => { if (e.pointerId !== pid) return; removeEventListener('pointermove', mover); removeEventListener('pointerup', fim); removeEventListener('pointercancel', fim); el.removeEventListener('touchmove', trava); if (pego) largar(e); else if (e.type === 'pointerup' && Math.hypot(e.clientX - x0, e.clientY - y0) < 9) { const v = Motor.V.vis, o = OBJ[id], it = novoItem(id, (v[0] + v[1]) / 2 + ale(-90, 90), o.tipo === 'parede' ? S.p.yb - 230 : o.tipo === 'teto' ? S.p.yt + 70 : S.p.yb + ale(120, 260)); toque = { it, cai: 1 }; largar(e); } };
    const trava = (e) => { const c = e.touches[0], dx = c.clientX - x0, dy = c.clientY - y0; if (pego || (deitado ? -dx > Math.abs(dy) : -dy > Math.abs(dx) * 0.8)) if (e.cancelable) e.preventDefault(); };
    el.addEventListener('touchmove', trava, { passive: false }); addEventListener('pointermove', mover, { passive: false }); addEventListener('pointerup', fim); addEventListener('pointercancel', fim);
  }
  function novoItem(id, x, y) { const it = { id, uid: est.n++, x, y, m: 1, v: false, on: false, pai: null, pulo: null }; est.itens.push(it); return it; }
  function tirar(id, e) { const r = palco.getBoundingClientRect(), [x, y] = Motor.paraPintura(e.clientX - r.left, e.clientY - r.top), it = novoItem(id, x, y); const o = OBJ[id]; const h = Motor.medida(it)[1]; it.y = y + (o.tipo === 'teto' ? 0 : Math.min(h * 0.35, 80)); toque = { it, x, y, ix: it.x, iy: it.y, novo: true, andou: 99 }; it.solta = true; ui.sel = null; $('#mexer').hidden = true; Som.pegar(o.mat); Comum.vibrar(12); bandeja(); }
  const filhos = (it) => est.itens.filter((i) => i.pai === it.uid);
  function arrastar(e) {
    const T = toque; if (!T?.it) return; const r = palco.getBoundingClientRect(), [x, y] = Motor.paraPintura(e.clientX - r.left, e.clientY - r.top), it = T.it, o = OBJ[it.id]; T.fora = e.clientY > r.bottom + 14 || (innerWidth > innerHeight && e.clientX > r.right + 14); const dx = x - T.x, dy = y - T.y; T.andou = Math.max(T.andou || 0, Math.hypot(dx, dy) * Motor.V.k); if (T.andou < 7) return; it.solta = true; $('#mexer').hidden = true;
    const ax = it.x, ay = it.y; it.pai = null; it.x = T.ix + dx; it.y = T.iy + dy; const mv = est.itens.filter((i) => OBJ[i.id].topo).map((i) => ({ it: i, o: OBJ[i.id], a: Motor.aspecto(i.id) })), ap = Regras.apoio(S.p, o, it, mv, S.m.peitoril);
    if (ap) { it.pai = ap.pai; it.x = ap.x; it.y = ap.y; if (T.ap !== ap.pai) { Som.toque(); Comum.vibrar(8); } T.ap = ap.pai; } else { T.ap = null; Regras.conter(S.p, o, Motor.aspecto(it.id), it, Motor.V.vis); }
    for (const f of T.filhos ||= filhos(it).map((f) => ({ f, dx: f.x - ax, r: (ay - f.y) / Math.max(1, Motor.medida({ ...it, y: ay })[1]) }))) { const nh = Motor.medida(it)[1]; f.f.x = it.x + f.dx * nh / (f.h0 ||= Motor.medida({ ...it, y: ay })[1]); f.f.y = it.y - f.r * nh; f.f.solta = true; }
  }
  function largar(e) {
    const T = toque; toque = null; if (!T?.it) return; const it = T.it, o = OBJ[it.id]; it.solta = false; (T.filhos || []).forEach((f) => { f.f.solta = false; });
    if (T.fora || e?.type === 'pointercancel' && T.novo) { devolver(it); return; }
    if ((T.andou || 0) < 7 && !T.cai) { mexer(it); escolher(it); return; }
    if (!it.pai) Regras.conter(S.p, o, Motor.aspecto(it.id), it, Motor.V.vis); it.pulo = 0; Som.por(o.mat); Comum.vibrar(22, 130); const [x, y, w, h] = Motor.caixaDe(it); if (o.tipo === 'chao') Motor.solta('po', x + w / 2, y + h, 5, { e: w * 0.35, v: 46, r: 11, d: 0.6 }); if (o.luz && T.novo) setTimeout(() => { if (S) { it.on = true; it.acende = 0; Som.luz(true); guardar(); } }, 380); if (o.vida === 'balanca' || o.vida === 'pendulo') it.mexe = 1.4; escolher(T.novo || T.cai ? null : it); bandeja(); guardar();
  }
  function devolver(it) { filhos(it).forEach((f) => { f.pai = null; Regras.conter(S.p, OBJ[f.id], Motor.aspecto(f.id), f, Motor.V.vis); }); est.itens.splice(est.itens.indexOf(it), 1); S.est.itens = est.itens; ui.sel = null; $('#mexer').hidden = true; Som.desembrulhar(); bandeja(); guardar(); }
  function escolher(it) { ui.sel = it; const m = $('#mexer'); if (!it) { m.hidden = true; luzBotao(); return; } m.hidden = false; const [x, y, w, h] = Motor.caixaDe(it), [cx0, cy0] = Motor.paraTela(x + w / 2, y), [, cy1] = Motor.paraTela(0, y + h), W2 = 104; m.style.left = lim(cx0, W2 + 4, Motor.V.w - W2 - 4) + 'px'; m.style.top = (cy0 > 130 ? cy0 - 60 : Math.min(cy1 + 8, Motor.V.h - 62)) + 'px'; luzBotao(); }
  $('#mexer').onclick = (e) => { const k = e.target.closest('button')?.dataset.m, it = ui?.sel; if (!k || !it) return; Som.toque(); Comum.vibrar(8); if (k === 'v') { it.v = !it.v; it.pulo = 0; } if (k === '+' || k === '-') { const h0 = Motor.medida(it)[1], fs = filhos(it).map((f) => [f, (it.y - f.y) / h0]); it.m = lim(Math.round((it.m + (k === '+' ? 0.08 : -0.08)) * 100) / 100, 0.68, 1.4); it.pulo = 0; if (!it.pai) Regras.conter(S.p, OBJ[it.id], Motor.aspecto(it.id), it, Motor.V.vis); const h1 = Motor.medida(it)[1]; fs.forEach(([f, q]) => { f.y = it.y - q * h1; }); } if (k === 'x') return devolver(it); escolher(it); guardar(); };
  function mexer(it) {
    const o = OBJ[it.id], [x, y, w, h] = Motor.caixaDe(it); it.pulo = 0; it.mexe = 3; Comum.vibrar(14);
    if (o.luz) { it.on = !it.on; it.acende = it.on ? 0 : 1; Som.luz(it.on); } else if (o.vida === 'gato') { Som.ronronar(); Comum.vibrar(160, 40); Motor.solta('brilho', x + w / 2, y, 3, { e: 30, v: 30, r: 7 }); } else if (o.vida === 'cao') Som.latido(); else if (o.vida === 'planta') { Som.por('folha', 0.7); Motor.solta('petala', x + w / 2, y + h * 0.3, 5, { e: w * 0.3, v: 40, vy: 60, r: 7, d: 1.6, cor: it.id === 'limoeiro' || it.id === 'monstera' || it.id === 'ervas' ? '#8db36a' : it.id === 'lavanda' ? '#a08bd0' : '#f0a7a8' }); } else if (o.vida === 'musica') { it.on = !it.on; Som.vida(it.on ? 1 : 0.5); Som.sino(); } else if (o.vida === 'vapor') { it.on = !it.on; Som.por('metal'); } else if (o.vida === 'balanca') Som.ranger(); else if (o.som === 'sino') Som.sino(); else if (o.som === 'estrela') { Som.estrela(); Motor.solta('brilho', x + w / 2, y + h * 0.3, 7, { e: w * 0.4, v: 40, r: 9 }); } else Som.por(o.mat, 0.8); guardar();
  }
  function acertou(x, y) { const v = Motor.ordem().reverse(); for (const it of v) { const [a, b, w, h] = Motor.caixaDe(it), f = Math.max(0, 40 - w / 2), fy = Math.max(0, 40 - h / 2), q = OBJ[it.id].tipo === 'tapete' ? 0 : w * 0.06; if (x > a + q - f && x < a + w - q + f && y > b - fy && y < b + h + fy) return it; } return null; }

  // ================= touch on the painting
  let toque = null; const ponto = (e) => { const r = palco.getBoundingClientRect(); return Motor.paraPintura(e.clientX - r.left, e.clientY - r.top); };
  const raio = () => lim(42 / Motor.V.k, 66, 104);
  function zonaSuja(x, y) { for (const z of ['vidro', 'parede', 'chao']) { const g = S.grade[z]; if (!g || est.feito[z] || !L.tarefas.includes(z)) continue; for (const [a, b] of [[0, 0], [30, 0], [-30, 0], [0, 30], [0, -30]]) if (g.faltaEm(x + a, y + b)) return z; } return null; }
  palco.addEventListener('pointerdown', (e) => {
    if (!S || ui.final || toque || e.button) return; const [x, y] = ponto(e); try { palco.setPointerCapture(e.pointerId); } catch { /* synthetic event */ } ui.parado = 0; ui.demo = 0; acordar();
    if (ui.modo === 'arrumar' && ui.ferr !== 'pintar') {
      const cx0 = (S.caixas || []).find((c) => c.some >= 1 && Math.abs(x - c.x) < (c.w || 200) / 2 + 12 && y < c.y + 24 && y > c.y - (c.hh || 200) - 16); if (cx0) return abrirCaixa(cx0);
    const b = S.papel; if (b[2] && !est.bilhete && Math.hypot(x - b[0], y - b[1]) < 64) { est.bilhete = true; guardar(); Som.pagina(); Comum.vibrar(20); return void setTimeout(() => bilhete(L.id), 120); }
      const it = acertou(x, y); if (it) { toque = { id: e.pointerId, it, x, y, ix: it.x, iy: it.y, andou: 0 }; return; } escolher(null);
      const j = S.m.janelaBox; if (j && x > j[0] && x < j[2] && y > j[1] && y < j[3]) { est.janela = !est.janela; Som.janela(); Som.abrir(est.janela ? 1 : 0.6); Comum.vibrar(18); if (est.janela) Motor.solta('petala', (j[0] + j[2]) / 2, (j[1] + j[3]) / 2, 14, { e: 90, v: 90, vy: 60, vx: 30, r: 8, d: 3 }); guardar(); } return;
    }
    const bp = S.papel; if (bp[2] && !est.bilhete && Math.hypot(x - bp[0], y - bp[1]) < 64) { est.bilhete = true; guardar(); Som.pagina(); Comum.vibrar(20); return void setTimeout(() => bilhete(L.id), 120); }
    let lx = null, ld = raio(); for (const q of S.lixo) { const d = Math.hypot(q.x - x, q.y - y); if (!q.fim && !q.voa && d < ld) { ld = d; lx = q; } } if (lx && ui.ferr !== 'pintar') { if (ui.ferr !== 'lixo') pegar('lixo', true); toque = { id: e.pointerId, lixo: lx, x, y, t0: performance.now(), px: x, py: y, vx: 0, vy: 0 }; Som.pegar('papel'); Comum.vibrar(12); return; }
    let f = ui.ferr; const tw = S.teias.some((w) => w.vida > 0 && Math.hypot(x - w.x - Math.cos(w.a + 0.785) * w.r * 0.4, y - w.y - Math.sin(w.a + 0.785) * w.r * 0.4) < w.r * 0.65), tf = S.folhas.some((q) => !q.fim && Math.hypot(q.x - x, q.y - y) < raio() * 1.4);
    if (f !== 'pintar') { if (tw) f = 'teias'; else if (tf) f = 'folhas'; else if (!(f in S.grade) || !S.grade[f].dentro(x, y) || !S.grade[f].faltaEm(x, y)) { const z = zonaSuja(x, y); if (z && !(f === 'folhas' && z === 'chao' && !est.feito.folhas) && !(S.grade[f]?.dentro(x, y) && z !== f && !S.grade[z].faltaEm(x, y))) f = z; } } else if (!S.grade.pintar?.dentro(x, y)) { const z = zonaSuja(x, y); if (z) f = z; }
    if (f !== ui.ferr && f) pegar(f); if (!ui.ferr || est.feito[ui.ferr] && ui.ferr !== 'pintar') return; if (ui.ferr !== 'lixo') { Som.iniciar(); Som.esfregar(FERR[ui.ferr]); } toque = { id: e.pointerId, x, y, dx: 1, dy: 0, ang: null, tt: performance.now(), pinta: ui.ferr }; esfrega(x + 0.1, y, 0);
  });
  palco.addEventListener('pointermove', (e) => { if (!toque || toque.id !== e.pointerId || !S) return; if (toque.it) return arrastar(e); const v = e.getCoalescedEvents?.() || []; for (const c of v.length ? v : [e]) { const [x, y] = ponto(c); if (toque?.lixo) { const T = toque, n = performance.now(); T.vx = T.vx * 0.6 + (x - T.px) * 0.4 * 60; T.vy = T.vy * 0.6 + (y - T.py) * 0.4 * 60; T.px = x; T.py = y; T.lixo.x = x; T.lixo.y = y - 24; T.lixo.z = 20; T.lixo.a += (x - T.x) * 0.0008; T.andou = Math.max(T.andou || 0, Math.hypot(x - T.x, y - T.y)); T.n = n; perto(T.lixo); } else if (toque) esfrega(x, y, c.timeStamp || e.timeStamp); } });
  const solto = (e) => { if (!toque || toque.id !== e.pointerId || !S) return; if (toque.it) return largar(e); const T = toque; toque = null; Som.parar(); if (T.lixo) { const q = T.lixo; q.z = 0; if (q.voa || q.fim) return; if ((T.andou || 0) < 14) return ensacar(q); const v = Math.hypot(T.vx, T.vy), k = Math.min(1, 1500 / (v || 1)); q.vx = T.vx * k; q.vy = T.vy * k; Som.lixo(); perto(q); } guardar(); };
  palco.addEventListener('pointerup', solto); palco.addEventListener('pointercancel', solto); palco.addEventListener('contextmenu', (e) => e.preventDefault());

  const boca = () => [S.saco.x, S.saco.y - (S.saco.hh || 220) * 0.72];
  function perto(q) { const [bx, by] = boca(); if (!q.voa && Math.abs(q.x - bx) < 100 && q.y > by - 90 && q.y < S.saco.y + 40) ensacar(q); }
  function ensacar(q) { q.voa = { t: 0, x: q.x, y: q.y }; Som.lixo(); }
  function esfrega(x, y, ts) {
    const T = toque, f = ui.ferr, dx = x - T.x, dy = y - T.y, d = Math.hypot(dx, dy); if (d < 1.5 && ts) return; const dt = Math.max(4, (ts || 0) - (T.tt || 0)); if (ts) T.tt = ts; if (d > 0.5) { const q = Math.min(1, d / 26); T.dx += (dx / d - T.dx) * q; T.dy += (dy / d - T.dy) * q; } T.vel = d / dt; Som.velocidade(T.vel, Math.atan2(dy, dx));
    const r = raio(), dir = Math.atan2(T.dy, T.dx); if (f === 'teias') { teias(x, y, d); T.x = x; T.y = y; return; } if (f === 'folhas') { varrer(x, y, dx, dy, dt); T.x = x; T.y = y; return; }
    const P = { parede: [r, r * 0.92, 0.5], chao: [r * 1.05, r * 0.88, 0.42], vidro: [r * 1.12, 24, 0.62], pintar: [r * 1.12, 46, 1] }[f]; if (!P) { T.x = x; T.y = y; return; }
    const sujavel = f === 'parede' || f === 'chao', forca = P[2] * (sujavel ? 1 - 0.55 * Math.pow(ui.sujo, 2) : 1), reto = f === 'vidro' || f === 'pintar', ang = reto ? dir + Math.PI / 2 : dir, passoD = reto ? P[1] * 0.5 : P[1] * 0.42, n = Math.max(1, Math.ceil(d / passoD)); let novas = 0;
    for (let i = 1; i <= n; i++) { const X = T.x + dx * i / n, Y = T.y + dy * i / n; novas += f === 'pintar' ? Motor.rolar(X, Y, P[0], P[1], ang) : Motor.passar(f, X, Y, P[0], P[1], ang, forca, f === 'vidro' ? 'rodo' : ''); }
    if (sujavel) ui.sujo = Math.min(1, ui.sujo + novas * 0.00013 * (f === 'chao' ? 1.25 : 1)); T.x = x; T.y = y;
    if (d > 6) { if (f === 'chao' || f === 'vidro') { if (Math.random() < 0.55) Motor.solta('bolha', x, y, 1, { e: r * 0.8, v: 40, r: f === 'chao' ? 9 : 6, d: 0.7 }); if (Math.random() < 0.05) Som.bolha(); } if (f === 'parede' && Math.random() < 0.4) Motor.solta('po', x, y, 1, { e: r * 0.6, v: 50, vy: 40, r: 12 }); if (f === 'vidro' && Math.random() < 0.18) Motor.solta('gota', x, y + 16, 1, { e: r * 0.8, v: 8, r: 5, d: 0.5, cor: '#a89f86' }); if (novas > 3 && Math.random() < 0.08) Comum.vibrar(6, 50); }
    const g = S.grade[f]; medidores(); if (g.parte > 0.8) ui.ajuda = g; if (g.parte >= 0.96) concluir(f); if (f === 'chao') verPapel();
  }
  function verPapel() { const b = S.papel; if (!b[2] && !est.bilhete && (est.feito.chao || !S.grade.chao || !S.grade.chao.faltaEm(b[0], b[1]) && !S.grade.chao.faltaEm(b[0] + 16, b[1]) && !S.grade.chao.faltaEm(b[0] - 16, b[1]))) { b[2] = true; Som.estrela(); } }
  function teias(x, y, d) { for (const w of S.teias) { if (w.vida <= 0) continue; const cx1 = w.x + Math.cos(w.a + 0.785) * w.r * 0.4, cy1 = w.y + Math.sin(w.a + 0.785) * w.r * 0.4; if (Math.hypot(x - cx1, y - cy1) < w.r * 0.55 + 34) { w.vida -= d / 520 + 0.004; if (Math.random() < 0.3) Motor.solta('po', x, y, 1, { e: 40, v: 60, r: 11, cor: '225,228,230' }); if (w.vida <= 0) { est.teias.push(w.i); Som.teia(); Comum.vibrar(20); Motor.solta('po', cx1, cy1, 10, { e: w.r * 0.3, v: 90, r: 14, cor: '225,228,230' }); medidores(); if (!S.teias.some((q) => q.vida > 0)) return concluir('teias'); } } } }
  function varrer(x, y, dx, dy, dt) { const r = raio() * 1.25, k = Math.min(18, 1000 / dt); let mexeu = 0; for (const q of S.folhas) { if (q.fim || q.voa) continue; const a = q.x - x, b = q.y - y, d = Math.hypot(a, b); if (d < r) { const f = 1 - d / r * 0.6; q.vx = q.vx * 0.5 + dx * k * f * 0.95 + a / r * 90 + ale(-40, 40); q.vy = q.vy * 0.5 + dy * k * f * 0.95 + b / r * 50 + ale(-30, 30); q.va = ale(-7, 7); q.z = Math.min(22, (q.z || 0) + 7); q.b = (q.b || 0) + 1; mexeu++; } } if (mexeu && Math.random() < 0.35) Som.folha(); if (Math.random() < 0.25) Motor.solta('po', x, y, 1, { e: 50, v: 70, r: 13 }); }
  function soltos(dt) {
    const v = Motor.V.vis, p = S.p, at = (q, atr) => { q.x += q.vx * dt; q.y += q.vy * dt; q.a += (q.va || 0) * dt; const k = Math.exp(-atr * dt); q.vx *= k; q.vy *= k; if (q.va) q.va *= k; if (q.y < p.yb + 16) { q.y = p.yb + 16; q.vy = Math.abs(q.vy) * 0.3; } const [a, b] = Regras.chaoX(p, q.y), x0 = Math.max(a, v[0]) + 22, x1 = Math.min(b, v[1]) - 22; if (q.x < x0) { q.x = x0; q.vx = Math.abs(q.vx) * 0.4; } if (q.x > x1) { q.x = x1; q.vx = -Math.abs(q.vx) * 0.4; } if (q.y > v[3] - 26) { q.y = v[3] - 26; q.vy = -Math.abs(q.vy) * 0.3; } };
    const voar = (q) => { q.voa.t += dt * 2.3; const s = Math.min(1, q.voa.t), [bx, by] = boca(); q.x = q.voa.x + (bx - q.voa.x) * s; q.y = q.voa.y + (by - q.voa.y) * s - Math.sin(s * Math.PI) * 170; q.a += dt * 7; q.e = 1 - s * 0.45; if (s >= 1) { q.fim = true; S.saco.pulo = 0; Som.saco(); Comum.vibrar(20, 110); return true; } };
    for (const q of S.lixo) { if (q.fim) continue; if (q.voa) { if (voar(q)) { est.lixo.push(q.i); medidores(); guardar(); if (S.lixo.every((o) => o.fim)) concluir('lixo'); } } else if (toque?.lixo !== q && (q.vx || q.vy)) { at(q, 3.2); perto(q); if (Math.hypot(q.vx, q.vy) < 8) q.vx = q.vy = 0; } }
    for (const q of S.folhas) { if (q.fim) continue; if (q.voa) { if (voar(q)) { est.folhas.push(q.i); medidores(); guardar(); if (S.folhas.every((o) => o.fim || o.voa) && S.folhas.every((o) => o.fim)) concluir('folhas'); } } else { q.z = Math.max(0, (q.z || 0) - 60 * dt); if (q.vx || q.vy) { at(q, 2.6); const [bx, by] = boca(); if ((Math.hypot(q.x - bx, q.y - S.saco.y + 60) < 190 && q.y > by - 60) || q.b > 46 || (S.folhas.filter((o) => !o.fim && !o.voa).length <= 2 && q.b > 4)) q.voa = { t: 0, x: q.x, y: q.y }; else if (Math.hypot(q.vx, q.vy) < 6) q.vx = q.vy = 0; } } }
  }
  function abrirCaixa(b) { b.some = 0.999; b.sai = 1; b.pulo = 0; Som.caixa(); Comum.vibrar(30, 140); Motor.solta('isopor', b.x, b.y - 150, 26, { e: 60, v: 200, vy: -330, r: 6, d: 1 }); est.caixas[b.i] = true; guardar(); setTimeout(() => { if (S) bandeja(); }, 300); }

  // ================= finale
  $('#luzB').onclick = () => {
    if (!S || ui.final) return; ui.final = { t: 0, z: 1 }; escolher(null); document.body.classList.add('calada'); $('#luzB').hidden = true; Som.final(); Som.abrir(1); Som.vida(1); Comum.vibrar(60, 80); est.janela = true; let k = 0; for (const it of est.itens) if (OBJ[it.id].luz && (L.noite || OBJ[it.id].desenho || !it.on)) { it.on = false; const s = S; setTimeout(() => { if (S !== s) return; it.on = true; it.acende = 0; Som.luz(true); }, 900 + k++ * 420); }
  };
  function fimLuz() { est.pronto = true; const f = tirarFoto(); guardarJa(); const s = S; ui.final = null; S.frio = 0; S.quente = 1; S.luz = L.noite ? 0.6 : 1; document.body.classList.remove('calada'); bandeja(); setTimeout(() => { if (S === s) comparar(L.id, f, true); }, 300); }

  // ================= loop
  function acordar() { if (!laco) { antes = performance.now(); laco = requestAnimationFrame(quadro); } }
  let lentos = 0;
  function quadro(agora) {
    laco = 0; if (document.hidden || pausado) return; const real = agora - antes, dt = Math.min(0.05, real / 1000); antes = agora; if (tela === 'inicio') { if (!Comum.calmo()) poeira(dt, agora / 1000); laco = requestAnimationFrame(quadro); return; } if (tela !== 'lugar' || !S || !$('#folha').hidden) { if (tela === 'lugar' && S) laco = requestAnimationFrame(quadro); return; }
    if (real > 34 && real < 400) { if (++lentos === 90 && Motor.V.dpr > 1.3) { const r = $('#quadro').getBoundingClientRect(); palco.width = Math.round(r.width * 1.25); palco.height = Math.round(r.height * 1.25); Motor.V.dpr = 1.25; } } else if (lentos) lentos -= 0.5;
    animar(dt); Motor.quadro(cx, dt, ui); laco = requestAnimationFrame(quadro);
  }
  function animar(dt) {
    ui.parado += dt; soltos(dt); if (!est.bilhete && !S.papel[2]) verPapel(); const F = ui.final;
    if (F) { F.t += dt; const q = lim((F.t - 0.5) / 4, 0, 1), e = q * q * (3 - 2 * q); F.f0 ??= S.frio; S.frio = F.f0 * (1 - e); S.quente = e; S.luz += ((L.noite ? 0.6 : 1) - S.luz) * dt; S.zoom = 1 + Math.sin(lim(F.t / 6, 0, 1) * Math.PI) * 0.055 * (Comum.calmo() ? 0 : 1); if (Math.random() < dt * 9) Motor.solta('brilho', ale(90, 680), ale(150, 1100), 1, { v: 10, r: 9, d: 1.2 }); if (F.t > 6) { S.zoom = 1; fimLuz(); } }
    else { S.frio += (alvoFrio() - S.frio) * Math.min(1, dt * 1.6); if (est.pronto) S.quente += (1 - S.quente) * Math.min(1, dt * 2); const la = L.noite ? (est.pronto ? 0.6 : 0) : est.feito.vidro ? 1 : 0.55 * Math.pow(S.grade.vidro?.parte || 0, 1.5); S.luz += (la - S.luz) * Math.min(1, dt * 2.5); }
    if (S.sacoSai && S.saco.some > 0) S.saco.some = Math.max(0, S.saco.some - dt * 1.4); if (S.saco.pulo != null && (S.saco.pulo += dt) > 1.2) S.saco.pulo = null; for (const b of S.caixas || []) { if (b.pulo != null && (b.pulo += dt) > 1.2) b.pulo = null; if (b.sai) b.some = Math.max(0, b.some - dt * 2.6); }
    for (const it of est.itens) { if (it.pulo != null && (it.pulo += dt) > 0.9) it.pulo = null; if (it.mexe > 0) it.mexe -= dt; if (it.on && it.acende < 1) it.acende = Math.min(1, it.acende + dt * (OBJ[it.id].desenho ? 0.7 : 2.2)); const o = OBJ[it.id]; if (o.vida === 'vapor' && it.on && Math.random() < dt * 9) { const [x, y, w] = Motor.caixaDe(it); Motor.solta('vapor', x + w * 0.5, y, 1, { e: 6, v: 8, vy: -60, r: 13, d: 1.7 }); } if (o.vida === 'musica' && it.on && Math.random() < dt * 1.6) { const [x, y, w] = Motor.caixaDe(it); Motor.solta('nota', x + w * 0.5, y, 1, { e: 16, v: 10, vy: -70, vx: 30, d: 2.2 }); } }
    if (est.janela && !L.noite && Math.random() < dt * 0.3 && S.m.janelaBox) { const j = S.m.janelaBox; Motor.solta('petala', (j[0] + j[2]) / 2, (j[1] + j[3]) / 2, 1, { e: 60, v: 50, vy: 70, r: 7, d: 4 }); }
    if (ui.torce && (ui.torce.t += dt) > 1.25) { ui.torce = null; Motor.solta('brilho', (Motor.V.vis[0] + Motor.V.vis[1]) / 2, Motor.V.vis[3] - 230, 5, { e: 60, v: 60, r: 9 }); }
    if (ui.modo === 'limpar' && !toque && ui.parado > 7 && S.grade[ui.ferr] && ui.ferr !== 'pintar') ui.ajuda = S.grade[ui.ferr];
  }
  /** over the painting: the tool in the hand, or the tool showing by itself what to do */
  function depois(g) {
    const f = ui.ferr; if (!f || ui.torce) return; const nome = FERR[f], T = toque;
    if (T && !T.lixo && !T.it) { const w = Math.atan2(T.dy, T.dx), reto = f === 'vidro' || f === 'pintar'; let a = reto ? w + Math.PI / 2 : lim(T.dx * 0.3, -0.35, 0.35); if (reto) { while (a > Math.PI / 2) a -= Math.PI; while (a < -Math.PI / 2) a += Math.PI; a = lim(a, -1.2, 1.2); } T.ang = T.ang == null ? a : T.ang + (a - T.ang) * 0.25; return Motor.ferramenta(g, { nome, x: T.x, y: T.y, ang: T.ang, sujo: f === 'chao' || f === 'parede' ? ui.sujo : 0, aperta: Math.min(1, (T.vel || 0) / 2) }); }
    if (T || ui.parado < (dados.visto[f] ? 9 : 1)) return; ui.demo += 0.016; const q = (ui.demo % 2.6) / 2.6, alfa = Math.min(1, q * 6, (1 - q) * 6) * 0.85, v = Motor.V.vis;
    if (f === 'lixo') { const b = S.lixo.find((o) => !o.fim && !o.voa); if (!b) return; const [bx, by] = boca(), s = lim((q - 0.2) / 0.6, 0, 1), e = s * s * (3 - 2 * s), x = b.x + (bx - b.x) * e, y = b.y + (by - b.y) * e - Math.sin(e * Math.PI) * 70; g.globalAlpha = alfa * 0.9; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 30 - 5 * Math.sin(q * 6), 0, 7); g.stroke(); g.globalAlpha = alfa * 0.35; g.fillStyle = '#fff'; g.fill(); g.globalAlpha = 1; return; }
    let c = null; if (f === 'teias') { const w = S.teias.find((o) => o.vida > 0); if (w) c = [w.x + Math.cos(w.a + 0.785) * w.r * 0.45, w.y + Math.sin(w.a + 0.785) * w.r * 0.45, 40]; } else if (f === 'folhas') { const b = S.folhas.find((o) => !o.fim && !o.voa); if (b) c = [b.x, b.y, 80]; } else if (S.m.demo[f]) c = [lim(S.m.demo[f][0], v[0] + 90, v[1] - 90), S.m.demo[f][1], S.m.demo[f][2]]; if (!c) return;
    const x = c[0] + Math.sin(q * 12.5) * c[2], y = c[1] + (q - 0.5) * c[2] * 0.7, reto = f === 'vidro' || f === 'pintar'; Motor.ferramenta(g, { nome, x, y, ang: reto ? 0 : Math.cos(q * 12.5) * 0.22, alfa });
  }
  addEventListener('pointerup', () => { if (S && ui?.ferr && !dados.visto[ui.ferr] && (parte(ui.ferr) > 0.12)) dados.visto[ui.ferr] = 1; });

  // ================= sheets
  let fechou = null;
  function folha(classe, monta, aoFechar) { const p = $('#papel'); p.className = classe || ''; p.replaceChildren(); const x = document.createElement('button'); x.className = 'fecha'; x.ariaLabel = t('fechar'); x.innerHTML = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'; x.onclick = fecharFolha; monta(p); if (classe !== 'foto') p.append(x); fechou = aoFechar; $('#folha').hidden = false; }
  function fecharFolha() { $('#folha').hidden = true; Som.toque(); const f = fechou; fechou = null; f?.(); acordar(); }
  $('#folha').onclick = (e) => { if (e.target.id === 'folha') fecharFolha(); };
  const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; };
  const bt = (txt, cls, f) => { const b = el('button', txt, cls); b.onclick = f; return b; };
  function bilhete(id) { folha('bilhete', (p) => { p.append(el('p', t('b_' + id)), el('p', t('as_' + id), 'as')); }); }
  function ajustes() {
    folha('', (p) => { p.append(el('h2', t('ajustes'))); const op = (n, v, f) => { const b = el('button', null, 'op'); b.append(el('span', n), el('b', v)); b.onclick = () => { f(b); }; p.append(b); return b; }; const lig = (v) => t(v ? 'ligado' : 'desligado');
      op(t('som'), lig(!Comum.mudo), () => { Comum.mutar(!Comum.mudo); ajustes(); Som.toque(); }); op(t('musica'), lig(Som.comMusica), () => { Som.musica(!Som.comMusica); Som.toque(); ajustes(); }); op(t('idioma'), Comum.idioma === 'pt' ? 'Português' : 'English', () => { Comum.trocarIdioma(Comum.idioma === 'pt' ? 'en' : 'pt'); if (tela === 'mapa') mapa(); ajustes(); }); op(t('ajuda'), '', ajudaFolha);
      let certeza = 0; op(t('apagar'), '', (b) => { if (!certeza++) { b.firstChild.textContent = t('apagarCerteza'); return; } for (const l of LUGARES) { ls.gravar('dd-a-' + l.id, null); ls.gravar('dd-d-' + l.id, null); } dados = { lugares: {}, visto: {} }; ls.gravar('dd-1', dados); fecharFolha(); if (tela === 'mapa') mapa(); }); });
  }
  function ajudaFolha() { folha('', (p) => { p.append(el('h2', t('ajuda'))); for (let i = 1; i < 5; i++) p.append(el('p', t('ajuda' + i))); }); }
  function comparar(id, f, fim) {
    const a = ls.ler('dd-a-' + id, null), d = f || ls.ler('dd-d-' + id, null) || 'arte/' + id + '.webp'; folha('foto', (p) => { const c = el('div', null, 'compara'), i1 = new Image(), i2 = new Image(); i1.src = d; i2.src = a || d; i2.className = 'a'; if (!a) i2.style.filter = 'grayscale(.7) brightness(.55)'; i1.alt = t('depois'); i2.alt = t('antes'); c.append(i1, i2, el('s'), el('q', t('antes')), el('q', t('depois')));
      const m = (e) => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', lim((e.clientX - r.left) / r.width * 100, 0, 100) + '%'); }; c.onpointerdown = (e) => { c.dataset.m = 1; try { c.setPointerCapture(e.pointerId); } catch { /* synthetic */ } m(e); }; c.onpointermove = (e) => { if (e.buttons) m(e); }; if (!Comum.calmo() && fim) { let q = 0; const id_ = setInterval(() => { q += 0.02; if (c.dataset.m || q > 1 || !c.isConnected) return clearInterval(id_); c.style.setProperty('--x', 100 - 88 * (1 - Math.pow(1 - q, 3)) + '%'); if (q >= 1) c.style.setProperty('--x', '12%'); }, 24); }
      const ac = el('div', null, 'acoes'); if (fim) ac.append(bt(t('proximo'), 'placa', () => { const ult = LUGARES.every((l) => dados.lugares[l.id]?.pronto) && !dados.fim; fechou = null; fecharFolha(); sairLugar(); if (ult) { dados.fim = 1; setTimeout(fimDeTudo, 1500); } }), bt(t('arrumarMais'), 'linha', fecharFolha)); else ac.append(bt(t('fechar'), 'linha', album)); p.append(c, ac); }, fim ? null : null);
  }
  function lidos(p) { const ls_ = LUGARES.filter((l) => dados.lugares[l.id]?.bilhete); if (!ls_.length) return; const d = el('div', null, 'lidos'); d.append(el('h2', t('bilhetes'))); for (const l of ls_) { const q = el('p', t('b_' + l.id) + ' '); q.append(el('span', t('as_' + l.id))); d.append(q); } p.append(d); }
  function album() { folha('largo', (p) => { p.append(el('h2', t('album'))); const pr = LUGARES.filter((l) => dados.lugares[l.id]?.pronto); if (!pr.length) p.append(el('p', t('semFotos'))); const g = el('div', null, 'fotos'); for (const l of pr) { const b = el('button'), i = new Image(); i.src = ls.ler('dd-d-' + l.id, null) || 'arte/' + l.id + '.webp'; i.alt = ''; b.append(i, t(l.id)); b.onclick = () => { Som.pagina(); comparar(l.id); }; g.append(b); } p.append(g); lidos(p); }); Som.pagina(); }
  function fimDeTudo() { Som.final(); folha('largo', (p) => { p.append(el('h2', t('fim')), el('p', t('fimTexto'))); lidos(p); }); }

  // ================= wiring
  $('#entrar').onclick = () => { Som.iniciar(); Som.ligar(); Som.janela(); Comum.vibrar(20); veu(mapa); };
  $('#sair').onclick = () => { Som.toque(); sairLugar(); }; $('#ajudaB').onclick = () => { Som.toque(); ajudaFolha(); }; $('#engI').onclick = $('#engM').onclick = () => { Som.toque(); ajustes(); }; $('#albumB').onclick = album;
  let pausado = false;
  window.pausar = () => { pausado = true; Som.desligar(); cancelAnimationFrame(laco); laco = 0; if (S) guardarJa(); };
  window.retomar = () => { pausado = false; if (tela !== 'inicio') Som.ligar(); acordar(); };
  window.voltar = () => { if (!$('#folha').hidden) { fecharFolha(); return true; } if (tela === 'lugar') { if (!ui?.final) sairLugar(); return true; } if (tela === 'mapa') { Som.ambiente(null); mostrar('inicio'); acordar(); return true; } return false; };
  addEventListener('pagehide', () => { if (S) guardarJa(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') window.voltar(); });
  window.Casca?.cor?.('#294239');
  for (const n of ['mapa', ...Object.values(FERR), 'balde']) Motor.carregar(n);
  acordar();
  // for the automatic play test
  window.DD = { entrar, get S() { return S; }, get ui() { return ui; }, get est() { return est; }, get dados() { return dados; }, concluir, novoItem, bandeja, mapa, paraTela: Motor.paraTela, guardarJa };
})();
