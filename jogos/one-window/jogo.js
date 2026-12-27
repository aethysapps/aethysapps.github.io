// Screens, spyglass, shutter, reveal and the "what you missed" reel. Rules live in regras.js.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id), { t, ls } = Comum, lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
  const cv = $('cena'), g = cv.getContext('2d'), ZMIN = 0.62, ZMAX = 2.5;
  let lento = 0, longos = 0, W = 390, H = 700, lente = { x: 195, y: 240, r: 170 }, alvoLente = lente, modo = 'inicio', S = null, caso = null, semente = 1, sobra = 0, ultimo = 0, quadro = 0, parado = false, atrasoVer = 0;
  let cam = { x: 1200, y: -10, z: 0.8 }, vel = { x: 0, y: 0 }, zAlvo = 0.8, segue = null, foco = null, focoK = 0, descartados = new Set(), segura = 0, segurando = false, presa = null, abertura = 0, passo = 0, bateu = 0, rolo = null, vistoEv = new Set(), tremor = 0;
  let paredes = ls.ler('ow.parede', {}), chapas = 1, feitos = ls.ler('ow.feitos', {}), tentativa = ls.ler('ow.tent', {}), dia = ls.ler('ow.dia', null), liberado = () => { let i = 0; while (i < CASOS.length && feitos[CASOS[i].id]) i++; return i; };
  const calmo = Comum.calmo(), svg = { sim: '<svg viewBox="0 0 24 24"><path d="M4 13l5 5L20 6"/></svg>', nao: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>' };

  // ---- the notes: whole sentences from frases.js, one scrap each
  const falas = () => FRASES[Comum.idioma], doCaso = (id) => falas().caso[id];
  const frase = (i) => { if (caso.id !== 'dia') return doCaso(caso.id).p[i]; const c = S.pistas[i], v = falas().dia[(c.nao ? 'n_' : 'p_') + c.h]; return v[(Comum.hoje() + i) % v.length]; };
  let chegou = 1, tChegou = 0, gatilho = false, riscadas = new Set();
  /** loose scraps, written one after the other. pausa = seconds between them */
  // *text* inside a clue = what to look for: blue pencil underline
  const marca = (el, x) => { el.textContent = ''; x.split('*').forEach((q, k) => { if (!q) return; if (k % 2) { const m = document.createElement('mark'); m.textContent = q; el.append(m); } else el.append(q); }); };
  function recados(cx, v, atraso = 0.15, pausa = 0.75) { cx.textContent = ''; v.forEach((x, i) => { const p = document.createElement('p'), s = document.createElement('span'); p.className = 'recado r' + (i % 4); marca(s, x); p.append(s); if (!calmo) { p.style.animationDelay = atraso + i * pausa + 's'; s.style.animationDelay = atraso + 0.12 + i * pausa + 's'; } cx.append(p); }); return atraso + v.length * pausa; }
  function pendurar() {
    const ol = $('bilhete'); ol.textContent = ''; S.pistas.forEach((_, i) => { const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('span'); li.className = `recado r${i % 4}` + (i < chegou ? '' : ' vem') + (riscadas.has(i) ? ' riscada' : ''); marca(s, i < chegou ? frase(i) : ''); b.append(s); b.disabled = i >= chegou; b.setAttribute('aria-pressed', riscadas.has(i)); b.onclick = () => { if (modo === 'jogo') riscar(i, li, b); }; li.append(b); ol.append(li); });
  }
  function riscar(i, li, b) { const sim = !riscadas.has(i); sim ? riscadas.add(i) : riscadas.delete(i); li.classList.toggle('riscada', sim); b.setAttribute('aria-pressed', sim); sim ? Som.risco() : Som.apaga(); Comum.vibrar(10, 60); }
  const limparRiscos = () => { if (!riscadas.size) return; riscadas.clear(); [...$('bilhete').children].forEach((li) => { li.classList.remove('riscada'); li.firstChild.setAttribute('aria-pressed', false); }); };
  /** the next scrap slides in when the player gets somewhere with the last one, or at the latest at Regras.PRAZO */
  function entregar() {
    if (chegou >= S.pistas.length || segurando || S.t - tChegou < 4.5) return; if (!gatilho && S.t < Regras.PRAZO[chegou]) return;
    gatilho = false; tChegou = S.t; const li = $('bilhete').children[chegou], s = li.querySelector('span'); marca(s, frase(chegou)); li.firstChild.disabled = false; chegou++; li.classList.remove('vem'); li.classList.add('chega'); Som.bilhete(); Comum.vibrar(18, 90); lentear();
  }

  function medir() {
    W = innerWidth; H = innerHeight; const k = Math.min(devicePixelRatio || 1, [2, 1.5, 1.2][lento]); cv.width = Math.round(W * k); cv.height = Math.round(H * k); g.setTransform(k, 0, 0, k, 0, 0);
    const deitado = W > H * 1.15; document.body.classList.toggle('deitado', deitado); lentear(true); acordar();
  }
  // slow phone: after a run of long frames, drop the canvas resolution first, then the reflections
  const pesar = (ms) => { longos = Math.max(0, longos + (ms > 23 ? 1 : -0.5)); if (longos > 45 && lento < 2) { longos = 0; lento++; medir(); } };
  function lentear(ja) { const deitado = W > H * 1.15, p = $('hud').hidden ? null : $('painel').getBoundingClientRect(), larg = deitado && p ? p.left : W, alto = !deitado && p ? p.top : H; alvoLente = { x: larg / 2, y: alto / 2 + (deitado ? 0 : 14), r: Math.min(larg / 2 - 12, alto / 2 - (deitado ? 14 : 24)) }; if (ja || modo !== 'jogo') lente = { ...alvoLente }; }
  function acordar() { if (!quadro && !parado) { ultimo = performance.now(); quadro = requestAnimationFrame(laco); } }

  // ---- screens
  const TELAS = ['inicio', 'arquivoT', 'hud', 'dossie', 'revela', 'rolo', 'opcoes', 'parede'];
  const mostrar = (...ids) => TELAS.forEach((i) => { $(i).hidden = !ids.includes(i); });
  function inicio() { modo = 'inicio'; S = null; Som.sala(); mostrar('inicio'); $('bDia').textContent = t(dia?.d === Comum.hoje() && dia.ok ? 'diaFeito' : 'dia'); medir(); }
  function arquivo() {
    modo = 'arquivo'; mostrar('arquivoT'); const n = liberado(), cx = $('tiras'); cx.textContent = '';
    CASOS.forEach((c, i) => { const f = feitos[c.id], b = document.createElement('button'); b.className = f ? '' : i === n ? 'atual' : 'fechado'; if (f?.foto) { const im = new Image(); im.src = f.foto; im.alt = ''; b.append(im); } const num = document.createElement('b'), nm = document.createElement('span'); num.textContent = i + 1; nm.textContent = f || i <= n ? t(c.id) : t('trancado'); b.append(num, nm); b.disabled = i > n; b.onclick = () => { Som.papel(); abrir(c); }; cx.append(b); });
    $('arqFim').hidden = n < CASOS.length;
  }
  function abrir(c, sem) {

    if (c === 'dia') { const h = Comum.hoje(); $('bDia').textContent = t('preparando'); return setTimeout(() => { const d = Regras.casoDoDia(h); if (d) abrir(d.caso, d.semente); else inicio(); }, 40); }
    caso = c; const v = SEMENTES[c.id] || [1]; semente = sem ?? v[(tentativa[c.id] || 0) % v.length]; S = Regras.criar(caso, semente); for (let i = 0; i < 30; i++) S.passo();
    modo = 'dossie'; mostrar('hud', 'dossie'); descartados = new Set(); segue = foco = presa = null; segura = 0; segurando = false; sobra = 0; vistoEv = new Set(); dica(''); tutor = ['recado', 'faixa'].includes(c.id) && !feitos[c.id] ? 0 : -1; visto = 0; chegou = 1; tChegou = S.t; gatilho = false; riscadas = new Set();
    cam = { x: c.livre ? lim(S.gente[S.alvo].x + 60, 60, 2340) : (S.A + S.B) / 2, y: -40, z: ZMIN }; zAlvo = ZMIN; vel = { x: 0, y: 0 }; const i = CASOS.indexOf(c);
    $('dN').textContent = i < 0 ? new Date().toLocaleDateString(Comum.idioma === 'pt' ? 'pt-BR' : 'en-GB', { day: 'numeric', month: 'long' }) : t('caso', { n: i + 1 }); $('dT').textContent = t(i < 0 ? 'dia_n' : c.id); 
    escolhas(c, i); { const d = falas().dia.i, v = i < 0 ? d[Comum.hoje() % d.length] : doCaso(c.id).i; recados($('dP'), [...v, frase(0)]); $('dP').lastChild.classList.add('pista'); $('dP').lastChild.dataset.selo = t('selo'); v.concat(0).forEach((_, k) => setTimeout(() => { if (modo === 'dossie' && caso === c) Som.escreve(); }, calmo ? 0 : 250 + k * 750)); } pendurar(); $('dNovo').textContent = bonus ? t('tem_' + bonus) : ''; $('hud').dataset.fase = i < 0 ? 9 : i; $('bFoto').dataset.n = chapas > 1 ? chapas : ''; medir(); $('bFoto').style.setProperty('--p', 0);
  }
  // what you decided at the last wall holds for the next three files
  let bonus = null, visto = 0; function escolhas(c, i) {
    const w = PAREDES.findLast((x) => i >= x.depois && i < x.depois + 3); bonus = w ? paredes[w.depois] || null : null; chapas = bonus === 'segredo' ? 2 : 1;
    if (bonus === 'guarda') { const q = Regras.sorte(semente + 3), v = Comum.embaralhar(S.gente.filter((p) => p.id !== S.alvo && !p.guarda).map((p) => p.id), q); descartados = new Set(v.slice(0, 3)); }
  }
  const listar = (ol) => { ol.textContent = ''; S.pistas.forEach((_, i) => { const li = document.createElement('li'); marca(li, frase(i)); ol.append(li); }); };
  function observar() { Som.ligar(caso.cena); Som.janela(); modo = 'jogo'; mostrar('hud'); zAlvo = 1; if (caso.livre) { const a = S.gente[S.alvo]; cam.x = lim(a.x + a.dir * 30, 60, 2340); cam.y = a.z - 75; } window.Casca?.telaAcesa?.(true); if (tutor === 0) dica(t(caso.id === 'recado' ? 't_drag' : 't_anel')); $('mao').className = tutor === 0 ? (caso.id === 'recado' ? 'arrasta' : 'gira') : ''; acordar(); }
  let tutor = -1, tDica = 0; function dica(s, ms = 0) { clearTimeout(tDica); if (s) $('dica').textContent = s; $('dica').classList.toggle('vis', !!s); if (ms) tDica = setTimeout(() => $('dica').classList.remove('vis'), ms); }
  // The first file is the real game made small: every tip answers something that has just happened on the street.
  const chama = (id, v) => $(id).classList.toggle('chama', !!v);
  const ensinar = (de) => { if (tutor !== de) return; $('mao').className = ''; if (caso.id === 'faixa') { tutor = -1; return dica(''); } if (de === 0) { tutor = 1; dica(t('t_toca')); } else if (de === 1) { tutor = 2; dica(t('t_espera')); } };
  function observarAluno() {
    if (!segue) return; const l = segue.log, h0 = S.pistas[chegou - 1]; let novo = false;
    for (let i = l.length - 1; i >= 0 && l[i][0] > S.t - 0.3; i--) { const e = l[i]; if (e[0] <= visto) break; if (e[1] === h0.h && e[2] === !h0.nao) gatilho = true; if (S.pistas.some((c) => c.h === e[1])) novo = e[0]; }
    if (novo) visto = novo; if (caso.id !== 'recado' || tutor < 0) return; if (tutor < 2) { tutor = 2; $('mao').className = ''; dica(t('t_espera')); }
    if (!novo) return; const [s0, n0] = Regras.conta(segue, 'poste', S.t), [s1, n1] = Regras.conta(segue, 'tras', S.t), fora = descartados.has(segue.id); if (fora) return;
    const k = n0 ? 't_reto' : !s0 ? 't_espera' : chegou < 2 ? 't_parou' : n1 && !s1 ? 't_naoatras' : s1 ? 't_atras' : 't_parou'; dica(t(k)); chama('bFoto', k === 't_atras'); chama('bDescartar', k === 't_reto' || k === 't_naoatras');
  }
  function opcoes() { if (modo === 'jogo') { modo = 'pausa'; Som.calar(); } $('oT').textContent = t(modo === 'pausa' ? 'pausa' : 'ajustes'); $('oVolta').textContent = t(modo === 'pausa' ? 'continuar' : 'voltar'); $('oSai').hidden = modo !== 'pausa'; $('oVibra').textContent = t(Comum.vibracao() ? 'ligado' : 'desligado'); $('oSom').textContent = t(Comum.mudo ? 'desligado' : 'ligado'); $('oMusica').textContent = t(Som.musicaLigada ? 'ligado' : 'desligado'); $('oAjuda').textContent = ''; for (const x of TEXTOS[Comum.idioma].ajuda) { const p = document.createElement('p'); p.textContent = x; $('oAjuda').append(p); } $('oIdioma').textContent = Comum.idioma === 'pt' ? 'Português' : 'English'; $('opcoes').hidden = false; }
  function fecharOpcoes() { $('opcoes').hidden = true; if (modo === 'pausa') { modo = 'jogo'; Som.ligar(); pendurar(); lentear(); acordar(); } else if (modo === 'inicio') inicio(); }

  // ---- shutter
  function segurar() { if (modo !== 'jogo' || segurando) return; $('bFoto').classList.remove('chama'); if (!foco) { dica(t('mire'), 1400); Som.toque(); $('bFoto').classList.add('sem'); return; } segurando = true; presa = foco; segura = 0; bateu = 0; $('bFoto').classList.add('seg'); Comum.vibrar(14, 70); Som.toque(); }
  function soltar() { if (!segurando) return; segurando = false; $('bFoto').classList.remove('seg'); }
  function fotografar(p) {
    if (caso.livre && p.id !== S.alvo) { segurando = false; segura = 0; $('bFoto').classList.remove('seg'); $('bFoto').style.setProperty('--p', 0); Som.toque(); tutor = 2; const q = S.pistas.findIndex((c) => !!p.h[c.h] === c.nao), li = $('bilhete').children[Math.max(0, q)]; dica(t('nao_' + S.pistas[Math.max(0, q)].h)); if (li && !li.classList.contains('vem')) { li.classList.remove('nega'); void li.offsetWidth; li.classList.add('nega'); setTimeout(() => li.classList.remove('nega'), 2600); } descartados.add(p.id); Som.naoconfere(); segue = null; limparRiscos(); return; }
    segurando = false; segura = 0; $('bFoto').classList.remove('seg'); $('bFoto').style.setProperty('--p', 0); modo = 'revela'; Som.obturador(); Comum.vibrar(45, 200); $('clarao').classList.remove('vai'); void $('clarao').offsetWidth; $('clarao').classList.add('vai'); Som.calar(); window.Casca?.telaAcesa?.(false);
    const c = $('chapa'), cg = c.getContext('2d'), al = sobra / Regras.DT, tirada = document.createElement('canvas'); tirada.width = 480; tirada.height = 560;
    const tg = tirada.getContext('2d'); Cena.mundo(tg, S, { x: p.x + p.dir * 8, y: p.z - 66, z: 2.7 }, 480, 560, 240, 290, al, { ateZ: (p.a?.n === 'banco' ? (p.lado ? 180 : 17) : p.z) + 1.5 }); Cena.granular(tg, 480, 560, 0.8);
    const sobraS = Math.max(0, Math.round(S.dur - S.t)), usado = Math.round(S.t), ok = p.id === S.alvo; setTimeout(() => revelar(c, cg, tirada, p, ok, sobraS, usado), calmo ? 100 : 620);
  }
  function revelar(c, cg, tirada, p, ok, sobraS, usado) {
    mostrar('revela'); $('revela').scrollTop = 0; $('rT').textContent = t('revelando'); $('rX').textContent = $('rM').textContent = $('rB').textContent = ''; const ol = $('rP'); listar(ol); c.parentElement.hidden = false;
    // finish the night quietly so the witness can speak for whoever was photographed
    const fim = Regras.criar(caso, semente); while (fim.t < caso.dur) fim.passo(); const eu = fim.gente[p.id], certo = S.pistas.map((k) => ok || !!eu.h[k.h] !== k.nao); if (!ok && certo.every(Boolean)) certo[certo.length - 1] = false;
    const t0 = performance.now(), D = calmo ? 200 : 2400; const banho = (n) => { if (modo !== 'revela') return; const k = lim((n - t0) / D, 0, 1), e = k * k * (3 - 2 * k); cg.globalAlpha = 1; cg.fillStyle = '#d9a558'; cg.fillRect(0, 0, 480, 560); cg.globalAlpha = e; cg.drawImage(tirada, 0, Math.sin(n / 260) * 2 * (1 - k)); cg.globalAlpha = (1 - e) * 0.5; cg.fillStyle = '#5b2a08'; cg.fillRect(0, 0, 480, 560); cg.globalAlpha = 1; if (k < 1) requestAnimationFrame(banho); }; requestAnimationFrame(banho);
    Som.papel(); [...ol.children].forEach((li, i) => setTimeout(() => { if (modo !== 'revela') return; li.className = 'v ' + (certo[i] ? 'sim' : 'nao'); li.insertAdjacentHTML('beforeend', svg[certo[i] ? 'sim' : 'nao']); Som.marca(certo[i], i); Comum.vibrar(certo[i] ? 14 : 34, 120); }, D + 250 + i * (calmo ? 60 : 780)));
    setTimeout(() => { if (modo !== 'revela') return; ok ? venceu(tirada, sobraS, usado) : --chapas > 0 ? outraChapa(p) : perdeu(false); }, D + 400 + ol.children.length * (calmo ? 60 : 780));
  }
  const botao = (txt, cls, fn) => { const b = document.createElement('button'); b.className = cls + ' entra'; b.textContent = txt; b.onclick = () => { Som.toque(); fn(); }; $('rB').append(b); return b; };
  function venceu(tirada, sobraS, usado) {
    const eDia = caso.id === 'dia', ant = eDia ? null : feitos[caso.id], i = CASOS.indexOf(caso); Som.ganhou(); Comum.vibrar(60, 160);
    const m = document.createElement('canvas'); m.width = 150; m.height = 175; m.getContext('2d').drawImage(tirada, 0, 0, 150, 175); let foto = null; try { foto = m.toDataURL('image/webp', 0.62); } catch { /* no thumbnail */ }
    const melhor = Math.min(usado, ant?.s ?? 999); if (eDia) { dia = { d: Comum.hoje(), ok: 1, s: usado }; ls.gravar('ow.dia', dia); } else { feitos[caso.id] = { s: melhor, foto: usado <= melhor ? foto : ant.foto }; ls.gravar('ow.feitos', feitos); }
    $('rT').textContent = t('certo'); recados($('rX'), eDia ? [falas().dia.ok] : doCaso(caso.id).ok, 0.3, 0.9); $('rM').textContent = caso.livre ? '' : t('restou', { n: sobraS }) + (ant ? '. ' + t('recorde', { n: melhor }) : '');
    const prox = CASOS[i + 1]; const w = paredePendente(); if (!eDia) { if (w) botao(t('irParede'), 'lamina', () => parede(w)); else if (prox) botao(t('proximo'), 'lamina', () => abrir(prox)); else botao(t('verFim'), 'lamina', final); } botao(t('arquivo'), eDia ? 'lamina' : 'fita', arquivo); fimRolar();
  }
  function outraChapa(p) { $('rT').textContent = t('errado'); $('rX').textContent = t('outraVez'); $('rX').className = 'entra'; $('bFoto').dataset.n = ''; botao(t('voltarRua'), 'lamina', () => { descartados.add(p.id); segue = foco = presa = null; modo = 'jogo'; mostrar('hud'); lentear(); Som.ligar(caso.cena); acordar(); }); fimRolar(); }
  const paredePendente = () => PAREDES.find((w) => liberado() >= w.depois && !paredes[w.depois]);
  const fimRolar = () => { const v = $('revela'); v.scrollTo({ top: v.scrollHeight, behavior: calmo ? 'auto' : 'smooth' }); };
  function perdeu(tempo) {
    Som.perdeu(); if (caso.id !== 'dia') { tentativa[caso.id] = (tentativa[caso.id] || 0) + 1; ls.gravar('ow.tent', tentativa); }
    if (tempo) { modo = 'revela'; mostrar('revela'); Som.calar(); listar($('rP')); $('rP').querySelectorAll('li').forEach((l) => l.classList.add('v')); const cg = $('chapa').getContext('2d'), e = Cena.imgs.erro; cg.fillStyle = '#0d0906'; cg.fillRect(0, 0, 480, 560); if (e) cg.drawImage(e, 0, 0, e.width, e.width * 560 / 480, 0, 0, 480, 560); $('rB').textContent = $('rM').textContent = ''; }
    $('rT').textContent = t(tempo ? 'tarde' : 'errado'); $('rX').textContent = t(tempo ? 'tardeTexto' : 'erro'); $('rX').className = 'entra'; botao(t('veja'), 'lamina', verRolo); botao(t(caso.id === 'dia' ? 'arquivo' : 'denovo'), 'fita', () => (caso.id === 'dia' ? inicio() : abrir(caso))); fimRolar();
  }
  // ---- the reel: replay the same night and stop at each sighting
  function verRolo() {
    const prova = Regras.provar(caso, semente).S, cenas = Regras.flagrantes(prova).map((x, i) => ({ ...x, i })).sort((a, b) => a.t - b.t); S = Regras.criar(caso, semente); rolo = { cenas, i: -1, ate: 0 }; descartados = new Set(); modo = 'rolo'; mostrar('rolo'); lentear(); Som.ligar(); proxCena(); acordar();
  }
  function proxCena() { rolo.i++; if (rolo.i >= rolo.cenas.length) return fimRolo(); const c = rolo.cenas[rolo.i], ini = Math.max(S.t, c.t - 1.6); while (S.t < ini) S.passo(); vistoEv = new Set(S.ev); rolo.ate = c.t + 3.1; const p = S.gente[S.alvo]; cam = { x: p.x, y: p.z - 70, z: 1.35 }; zAlvo = 1.8; marca($('roloP'), frase(c.i)); $('roloP').classList.remove('entra'); Som.papel(); }
  function fimRolo() { if (modo !== 'rolo') return; if (caso.id === 'dia') inicio(); else abrir(caso); }

  // ---- the photo wall: two of the photos share something; tie them and decide
  const giro = [-3, 2.2, 1.6, -2.4, 2.8, -1.4];
  function cartao(id, i, legenda) {
    const b = document.createElement('button'); b.className = 'foto'; b.style.setProperty('--r', giro[i % 6] + 'deg'); const f = feitos[id]?.foto, im = f ? new Image() : retrato(id); if (f) { im.src = f; im.alt = ''; } b.append(im); const n = document.createElement('b'); n.textContent = t(id); b.append(n); if (legenda) { const s = document.createElement('span'); s.textContent = doCaso(id).v; b.append(s); } return b;
  }
  /** a photo taken again from the proven night, for files with no saved picture */
  function retrato(id) {
    const c = document.createElement('canvas'); c.width = 150; c.height = 175; const k = CASOS.find((x) => x.id === id), T = Regras.criar(k, SEMENTES[id][0]); const alvo = T.gente[T.alvo]; for (let i = 0; i < 80 || ((alvo.oculto || !alvo.anda || alvo.cruza) && i < 600); i++) T.passo(); Cena.mundo(c.getContext('2d'), T, { x: alvo.x + alvo.dir * 6, y: alvo.z - 62, z: 0.95 }, 150, 175, 75, 90, 0, { ateZ: alvo.z + 1.5, semGrade: 1, semReflexo: 1 }); return c;
  }
  let sel = null, ligado = false;
  function fio(a, b, cls) { const q = $('pFios').getBoundingClientRect(), p = [a, b].map((e) => { const x = e.getBoundingClientRect(); return [x.left + x.width / 2 - q.left, x.top + 7 - q.top]; }), m = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2 + 26], l = document.createElementNS('http://www.w3.org/2000/svg', 'path'); l.setAttribute('d', `M${p[0]} Q${m} ${p[1]}`); l.setAttribute('pathLength', 100); l.setAttribute('class', cls); $('pFios').append(l); return l; }
  function parede(w) {
    modo = 'parede'; mostrar('parede'); $('pFinal').hidden = true; $('parede').scrollTop = 0; Som.sala(); sel = null; ligado = false; const n = PAREDES.indexOf(w) + 1, cx = $('pFotos'); cx.className = ''; cx.textContent = $('pFios').textContent = $('pB').textContent = ''; $('pT').textContent = t('parede'); $('pP').textContent = t('par_' + n); $('pP').className = 'entra'; $('pPapel').hidden = true;
    w.fotos.forEach((id, i) => { const b = cartao(id, i, true); b.onclick = () => { if (ligado) return; if (sel === b) { b.classList.remove('sel'); sel = null; return Som.papel(); } Som.alfinete(); if (!sel) { sel = b; b.classList.add('sel'); return; } const a = sel; sel = null; a.classList.remove('sel');
      if (w.par.includes(a.dataset.id) && w.par.includes(id)) { ligado = true; fio(a, b, 'bom'); a.classList.add('liga'); b.classList.add('liga'); Som.lapis(); Comum.vibrar(30, 120); setTimeout(() => { if (modo === 'parede') decidir(w, n); }, calmo ? 50 : 700); } else { const l = fio(a, b, 'ruim'); setTimeout(() => l.remove(), 650); $('pP').textContent = t('par_nao'); $('pP').className = ''; void $('pP').offsetWidth; $('pP').className = 'entra'; setTimeout(() => { if (modo === 'parede' && !ligado) $('pP').textContent = t('par_' + n); }, 2200); } }; b.dataset.id = id; cx.append(b); });
  }
  function decidir(w, n) {
    $('pPapel').hidden = false; recados($('pX'), TEXTOS[Comum.idioma]['par_' + n + '_ok']); const p = document.createElement('p'); p.textContent = t('quem'); $('pB').append(p);
    for (const k of ['guarda', 'segredo']) { const b = document.createElement('button'); b.className = 'escolha entra'; const a = document.createElement('b'), e = document.createElement('span'); a.textContent = t('esc_' + k); e.textContent = t('esc_' + k + '_e'); b.append(a, e); b.onclick = () => { Som.papel(); paredes[w.depois] = k; ls.gravar('ow.parede', paredes); abrir(CASOS[Math.min(liberado(), CASOS.length - 1)]); }; $('pB').append(b); }
    $('parede').scrollTo({ top: 9999, behavior: calmo ? 'auto' : 'smooth' });
  }
  function final() {
    modo = 'parede'; mostrar('parede'); $('parede').scrollTop = 0; Som.sala(1.4); ligado = true; const g1 = Object.values(paredes).filter((x) => x === 'guarda').length, g2 = Object.values(paredes).filter((x) => x === 'segredo').length, cx = $('pFotos'); cx.className = 'todas'; cx.textContent = $('pFios').textContent = $('pB').textContent = ''; $('pT').textContent = t('fim_t'); $('pP').textContent = ''; $('pPapel').hidden = false; recados($('pX'), TEXTOS[Comum.idioma][g1 >= 3 ? 'fim_guarda' : g2 >= 3 ? 'fim_segredo' : 'fim_meio'], 0.6, 1.3); { const im = Cena.imgs['n-final']; $('pFinal').hidden = !im; if (im) $('pFinal').src = im.src; }
    CASOS.forEach((c, i) => { const b = cartao(c.id, i); b.style.animationDelay = i * 0.09 + 's'; b.onclick = () => { recados($('pX'), [doCaso(c.id).v], 0, 0); Som.papel(); }; cx.append(b); }); setTimeout(() => { if (modo !== 'parede') return; const f = [...cx.children]; for (let i = 0; i + 1 < f.length; i++) fio(f[i], f[i + 1], 'bom'); }, calmo ? 60 : 1900);
    const b = document.createElement('button'); b.className = 'lamina'; b.textContent = t('arquivo'); b.onclick = () => { Som.toque(); arquivo(); }; $('pB').append(b);
  }

  // ---- loop
  function eventos() {
    const pan = (x) => lim((x - cam.x) / 320, -0.8, 0.8), perto = (p) => lim(1 - Math.hypot(p.x - cam.x, (p.z - 60 - cam.y) * 0.8) / 330, 0, 1) * lim(cam.z * 0.75, 0.35, 1.2);
    for (const e of S.ev) { if (vistoEv.has(e)) continue; vistoEv.add(e); if (e.n === 'sino') Som.sino(); else if (e.n === 'apagou') { Som.queda(); Comum.vibrar(40, 90); if (S.gente.some((p) => p.h.fosforo)) setTimeout(Som.fosforo, 420); } else if (e.n === 'acendeu') Som.volta(); else if (e.n === 'pocada' && Math.abs(e.x - cam.x) < 260) Som.poca(1, pan(e.x)); }
    // footsteps: the person you follow, or else the two closest to the middle of the glass
    const ouvidos = segue ? [segue] : S.gente.filter((p) => !p.oculto && Math.abs(p.x - cam.x) < 150).sort((a, b) => Math.hypot(a.x - cam.x, a.z - 60 - cam.y) - Math.hypot(b.x - cam.x, b.z - 60 - cam.y)).slice(0, 2);
    for (const p of S.gente) { const n = Math.floor(p.f / Math.PI); if (n === p.pas) continue; const novo = p.pas != null; p.pas = n; if (!novo || !p.anda || p.oculto || !ouvidos.includes(p)) continue; const v = perto(p) * (p === segue ? 1 : 0.6); if (v > 0.12) Som.passo(Math.min(1, v), pan(p.x)); }
  }
  function laco(agora) {
    quadro = 0; const ms = agora - ultimo, dt = Math.min(0.05, ms / 1000); ultimo = agora; if (ms < 200 && modo === 'jogo') pesar(ms);
    if (parado) return;
    if (modo === 'jogo' || modo === 'rolo') {
      sobra += dt * (segurando ? 0.4 : 1); while (sobra >= Regras.DT) { S.passo(); sobra -= Regras.DT; } eventos(); Som.ambiente(S.chove, segurando); observarAluno(); if (modo === 'jogo') { entregar(); const k = 1 - Math.exp(-dt * 7); for (const q of ['x', 'y', 'r']) lente[q] += (alvoLente[q] - lente[q]) * k; } camera(dt);
      if (modo === 'jogo') { mirar(dt); if (segurando) { segura += dt / 0.85; if (Math.floor(segura * 2.4) > bateu) { bateu++; Comum.vibrar(18, 60); } if (segura >= 1) { fotografar(presa); } } else if (segura > 0) segura = Math.max(0, segura - dt * 4); $('bFoto').style.setProperty('--p', lim(segura, 0, 1) * 100); if (modo === 'jogo' && S.t >= S.dur && !caso.livre) { soltar(); perdeu(true); } }
      else if (S.t >= rolo.ate) proxCena();
    } else if (modo === 'dossie') { sobra += dt * 0.8; while (sobra >= Regras.DT && S.t < 3) { S.passo(); sobra -= Regras.DT; } if (sobra > Regras.DT) sobra = Regras.DT; }
    desenhar(agora / 1000); if (['jogo', 'rolo', 'inicio'].includes(modo) || (modo === 'dossie' && S.t < 3) || (modo === 'revela' && $('revela').hidden)) quadro = requestAnimationFrame(laco);
  }
  const lugar = (p) => { const al = sobra / Regras.DT; return [p.ax + (p.x - p.ax) * al, p.az + (p.z - p.az) * al]; };
  function camera(dt) {
    const k = 1 - Math.exp(-dt * 9), alvo = modo === 'rolo' ? S.gente[S.alvo] : segurando ? presa : segue; cam.z += ((segurando ? Math.max(zAlvo, Math.min(ZMAX, zAlvo * 1.16)) : zAlvo) - cam.z) * k;
    if (alvo && !alvo.oculto) { const [x, z] = lugar(alvo), k2 = 1 - Math.exp(-dt * 5); cam.x += (x + alvo.dir * 14 - cam.x) * k2; cam.y += (z - 62 - cam.y) * k2; vel.x = vel.y = 0; } else if (!dedos.size) { cam.x += vel.x * dt; cam.y += vel.y * dt; const a = Math.exp(-dt * 4.2); vel.x *= a; vel.y *= a; }
    if (teclas.size) { const v = 520 / cam.z * dt; if (teclas.has('ArrowLeft')) cam.x -= v; if (teclas.has('ArrowRight')) cam.x += v; if (teclas.has('ArrowUp')) cam.y -= v; if (teclas.has('ArrowDown')) cam.y += v; segue = null; ensinar(0); }
    prender(); const zz = Math.round((cam.z - ZMIN) / (ZMAX - ZMIN) * 100); if (zz !== atrasoVer) { atrasoVer = zz; $('anel').setAttribute('aria-valuenow', zz); $('anel').style.setProperty('--g', Math.log(cam.z / ZMIN) * 170 + 'px'); }
  }
  function prender() { const x = lim(cam.x, 60, 2340), y = lim(cam.y, -330, 150); if (x !== cam.x) vel.x = 0; if (y !== cam.y) vel.y = 0; cam.x = x; cam.y = y; }
  function mirar(dt) {
    let m = null, md = 1e9; for (const p of S.gente) { if (p.oculto) continue; const [x, z] = lugar(p), d = Math.hypot((x - cam.x) * cam.z, (z - 58 - cam.y) * cam.z * 0.8) - (p === foco ? 12 : 0) - (p === segue ? 40 : 0); if (d < md) { md = d; m = p; } }
    if (segurando) m = presa; else if (md > 42 + 26 * cam.z) m = null;
    if (m !== foco) { foco = m; focoK = 0; } focoK = Math.min(1, focoK + dt * 6);
    const b = $('bDescartar'), sem = !foco; if (b.disabled !== sem) b.disabled = sem; const r = t(foco && descartados.has(foco.id) ? 'devolver' : 'descartar'); if (b.lastElementChild.textContent !== r) b.lastElementChild.textContent = r; $('bFoto').classList.toggle('sem', sem);
  }
  function descartar() { if (modo !== 'jogo' || !foco) return; const id = foco.id; if (descartados.has(id)) { descartados.delete(id); Som.apaga(); } else { descartados.add(id); Som.descarta(); gatilho = true; limparRiscos(); if (segue === foco) segue = null; chama('bDescartar', false); if (caso.id === 'recado' && tutor >= 0) dica(t('t_outra')); } Comum.vibrar(12, 80); }

  function desenhar(tm) {
    if (modo === 'inicio') return capa(tm);
    if (!S) return; const al = sobra / Regras.DT, tr = segurando && !calmo ? Math.sin(tm * 31) * (1 - segura) * 0.8 : 0; Cena.mundo(g, S, cam, W, H, lente.x + tr, lente.y, al, { descartados, semReflexo: lento > 1 });
    // spyglass: dark room around a round piece of street; opens up as you lower it from the eye
    const olho = modo === 'dossie' ? 0 : lim((cam.z - ZMIN) / 0.22, 0, 1); abertura += (olho - abertura) * 0.2; const fora = Math.hypot(W, H), R = mix(fora, lente.r, 1 - (1 - abertura) ** 3) - segura * 16;
    if (abertura > 0.02) {
      g.fillStyle = 'rgba(9,6,3,.74)'; g.beginPath(); g.rect(0, 0, W, H); g.arc(lente.x, lente.y, R, 0, Math.PI * 2, true); g.fill();
      const q = g.createRadialGradient(lente.x, lente.y, R * 0.72, lente.x, lente.y, R); q.addColorStop(0, 'rgba(9,6,3,0)'); q.addColorStop(1, 'rgba(9,6,3,.72)'); g.fillStyle = q; g.beginPath(); g.arc(lente.x, lente.y, R, 0, Math.PI * 2); g.fill();
      const l = g.createLinearGradient(lente.x - R, lente.y - R, lente.x + R, lente.y + R); l.addColorStop(0, '#f6cf86'); l.addColorStop(0.28, '#8b5a20'); l.addColorStop(0.55, '#d79a42'); l.addColorStop(0.8, '#5b3912'); l.addColorStop(1, '#c98a34'); g.strokeStyle = l; g.lineWidth = 7; g.beginPath(); g.arc(lente.x, lente.y, R + 3, 0, Math.PI * 2); g.stroke(); g.strokeStyle = 'rgba(13,9,6,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(lente.x, lente.y, R - 0.5, 0, Math.PI * 2); g.stroke();
    }
    if (modo === 'jogo' && foco) { const [x, z] = lugar(foco), sx = lente.x + (x - cam.x) * cam.z, sy = lente.y + (z - 60 - cam.y) * cam.z, e = 1 + (1 - focoK) ** 2 * 0.5 - segura * 0.12, hw = Math.max(21, 33 * cam.z) * e, hh = Math.max(36, 68 * cam.z) * e, c = 11 + 4 * cam.z; g.strokeStyle = segue === foco ? '#fff0cf' : 'rgba(255,226,170,.85)'; g.lineWidth = segue === foco ? 3.4 : 2.2; g.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(sx + a * hw, sy + b * (hh - c)); g.lineTo(sx + a * hw, sy + b * hh); g.lineTo(sx + a * (hw - c), sy + b * hh); } g.stroke(); }

    if (modo !== 'rolo') { const alt = $('painel').getBoundingClientRect(), deit = W > H * 1.15, q = deit ? g.createLinearGradient(alt.left - 40, 0, alt.left + 20, 0) : g.createLinearGradient(0, alt.top - 30, 0, alt.top + 30); q.addColorStop(0, 'rgba(13,9,6,0)'); q.addColorStop(1, 'rgba(13,9,6,.94)'); g.fillStyle = q; deit ? g.fillRect(alt.left - 40, 0, W, H) : g.fillRect(0, alt.top - 30, W, H); relogio(); }
  }
  const rg = $('relogio').getContext('2d'); let relAnt = -1;
  function relogio() {
    const k = lim(S.t / S.dur, 0, 1), v = Math.floor(S.t * 4); if (v === relAnt) return; relAnt = v; const fim = S.dur - S.t < 20 && v % 4 < 2; rg.clearRect(0, 0, 128, 128); rg.save(); rg.translate(64, 64); rg.fillStyle = '#8b5a20'; rg.beginPath(); rg.arc(0, 0, 60, 0, 7); rg.fill(); rg.fillStyle = fim ? '#fff0cf' : '#dcae69'; rg.beginPath(); rg.arc(0, 0, 52, 0, 7); rg.fill();
    rg.fillStyle = 'rgba(29,17,7,.82)'; rg.beginPath(); rg.moveTo(0, 0); rg.arc(0, 0, 44, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); rg.fill(); rg.fillStyle = '#1d1107'; for (let i = 0; i < 12; i++) { rg.save(); rg.rotate(i * Math.PI / 6); rg.fillRect(-1.5, -51, 3, i % 3 ? 5 : 9); rg.restore(); } rg.rotate(k * Math.PI * 2); rg.fillStyle = '#f2a63a'; rg.fillRect(-2.5, -46, 5, 50); rg.fillStyle = '#1d1107'; rg.beginPath(); rg.arc(0, 0, 6, 0, 7); rg.fill(); rg.restore();
  }
  // ---- poster: the window, the spyglass, and somebody passing under the title
  function capa(tm) {
    g.fillStyle = '#0d0906'; g.fillRect(0, 0, W, H); const cheia = Cena.imgs['n-capa']; if (cheia) { const k = Math.max(W / cheia.width, H / cheia.height), w = cheia.width * k, h = cheia.height * k; g.drawImage(cheia, (W - w) / 2, (H - h) / 2, w, h); const q = g.createLinearGradient(0, H * 0.7, 0, H); q.addColorStop(0, 'rgba(13,9,6,0)'); q.addColorStop(1, 'rgba(13,9,6,.85)'); g.fillStyle = q; g.fillRect(0, H * 0.7, W, H * 0.3); return; } const im = Cena.imgs.capa; if (!im) return; const deit = W > H * 1.15, k = deit ? Math.max(W * 0.62 / im.width, H / im.height) : Math.max(W * 1.22 / im.width, H * 0.56 / im.height), w = im.width * k, h = im.height * k, x = deit ? W - w * 0.96 : W / 2 - w * 0.5, y = deit ? (H - h) / 2 : H * 0.3; g.drawImage(im, x, y, w, h);
    let q; if (deit) { q = g.createLinearGradient(x, 0, x + w * 0.3, 0); q.addColorStop(0, '#0d0906'); q.addColorStop(1, 'rgba(13,9,6,0)'); g.fillStyle = q; g.fillRect(x - 2, 0, w * 0.3 + 2, H); } else { q = g.createLinearGradient(0, y, 0, y + h * 0.2); q.addColorStop(0, '#0d0906'); q.addColorStop(1, 'rgba(13,9,6,0)'); g.fillStyle = q; g.fillRect(0, y - 2, W, h * 0.2 + 2); q = g.createLinearGradient(0, y + h * 0.8, 0, y + h); q.addColorStop(0, 'rgba(13,9,6,0)'); q.addColorStop(1, '#0d0906'); g.fillStyle = q; g.fillRect(0, y + h * 0.8, W, h * 0.2 + 2); }
    g.save(); g.beginPath(); g.rect(x + w * 0.21, y, w * 0.56, h * 0.7); g.clip(); g.strokeStyle = 'rgba(255,226,170,.34)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 46; i++) { const s = (i * 7919 % 97) / 97, py = y + ((tm * (380 + s * 260) + i * 61) % (h * 0.75)) - 20, px = x + w * 0.2 + ((i * 53.7 + s * 90) % (w * 0.58)); g.moveTo(px, py); g.lineTo(px - 2, py + 15 + s * 9); } if (!calmo) g.stroke(); g.restore();
  }

  // ---- input
  addEventListener('pointerdown', () => { Som.ligar(); if (modo === 'inicio') Som.sala(); }, { once: true });
  const dedos = new Map(), teclas = new Set(); let toque = null, pin = 0, hist = [];
  cv.addEventListener('pointerdown', (e) => { if (modo !== 'jogo') return; try { cv.setPointerCapture(e.pointerId); } catch { /* synthetic */ } dedos.set(e.pointerId, [e.clientX, e.clientY]); vel = { x: 0, y: 0 }; if (dedos.size === 1) { toque = { x: e.clientX, y: e.clientY, t: performance.now(), m: 0 }; hist = [[performance.now(), e.clientX, e.clientY]]; } else { toque = null; pin = 0; } });
  cv.addEventListener('pointermove', (e) => {
    const a = dedos.get(e.pointerId); if (!a || modo !== 'jogo') return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (dedos.size === 1) { if (toque) { toque.m += Math.abs(dx) + Math.abs(dy); if (toque.m > 9) { if (!segurando) segue = null; if (toque.m > 90) ensinar(0); } else return; } if (segurando) return; const f = 1.12 / cam.z; cam.x -= dx * f; cam.y -= dy * f; prender(); hist.push([performance.now(), e.clientX, e.clientY]); if (hist.length > 6) hist.shift(); }
    else { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pin) zoom(zAlvo * d / pin); pin = d; }
  });
  const larga = (e) => {
    if (!dedos.delete(e.pointerId)) return; pin = 0; if (modo !== 'jogo') return;
    if (toque && toque.m <= 9 && performance.now() - toque.t < 450) { let m = null, md = 46; for (const p of S.gente) { if (p.oculto) continue; const [x, z] = lugar(p), d = Math.hypot(lente.x + (x - cam.x) * cam.z - toque.x, (lente.y + (z - 55 - cam.y) * cam.z - toque.y) * 0.7); if (d < md) { md = d; m = p; } } if (m) { if (segue === m) segue = null; else { segue = m; ensinar(0); ensinar(1); } Som.toque(); Comum.vibrar(10, 70); if (zAlvo < 0.95) zoom(1.2); } }
    else if (toque && !dedos.size && hist.length > 1) { const a = hist[0], b = hist[hist.length - 1], d = (b[0] - a[0]) / 1000; if (d > 0.01 && performance.now() - b[0] < 60) vel = { x: -(b[1] - a[1]) / d / cam.z * 1.1, y: -(b[2] - a[2]) / d / cam.z * 1.1 }; } toque = null;
  };
  cv.addEventListener('pointerup', larga); cv.addEventListener('pointercancel', larga);
  let dente = 0; function zoom(z) { zAlvo = lim(z, ZMIN, ZMAX); if (caso?.id === 'faixa') ensinar(0); const d = Math.round(Math.log(zAlvo) * 9); if (d !== dente) { dente = d; Som.dente(); Comum.vibrar(4, 40); } }
  addEventListener('wheel', (e) => { if (modo === 'jogo') zoom(zAlvo * Math.exp(-e.deltaY * 0.0014)); }, { passive: true });
  const an = $('anel'); let ax = null; an.addEventListener('pointerdown', (e) => { ax = e.clientX; try { an.setPointerCapture(e.pointerId); } catch { /* ok */ } }); an.addEventListener('pointermove', (e) => { if (ax == null) return; zoom(zAlvo * Math.exp((e.clientX - ax) / 105)); ax = e.clientX; }); for (const n of ['pointerup', 'pointercancel']) an.addEventListener(n, () => { ax = null; }); an.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { zoom(zAlvo * (e.key === 'ArrowRight' ? 1.12 : 0.89)); e.stopPropagation(); e.preventDefault(); } });
  const bf = $('bFoto'); bf.addEventListener('pointerdown', (e) => { e.preventDefault(); try { bf.setPointerCapture(e.pointerId); } catch { /* ok */ } segurar(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) bf.addEventListener(n, soltar); bf.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => { if (modo === 'rolo' && (e.key === ' ' || e.key === 'Enter')) return; if (modo !== 'jogo') { if (e.key === 'Escape') window.voltar(); return; } if (e.key.startsWith('Arrow')) { teclas.add(e.key); e.preventDefault(); } else if (e.key === ' ' && !e.repeat) { e.preventDefault(); segurar(); } else if (e.key === ' ') e.preventDefault(); else if (e.key === 'x' || e.key === 'X') descartar(); else if (e.key === '+' || e.key === '=') zoom(zAlvo * 1.15); else if (e.key === '-') zoom(zAlvo / 1.15); else if (e.key === 'Escape') opcoes(); });
  addEventListener('keyup', (e) => { teclas.delete(e.key); if (e.key === ' ') soltar(); }); addEventListener('blur', () => { teclas.clear(); soltar(); });
  const liga = (id, fn) => { $(id).onclick = () => { Som.toque(); fn(); }; };
  liga('bJanela', () => { const w = paredePendente(); w ? parede(w) : abrir(CASOS[Math.min(liberado(), CASOS.length - 1)]); }); liga('bDia', () => abrir('dia')); liga('bArquivo', arquivo); liga('bVoltaA', inicio); liga('bAjustes', opcoes); liga('bPausa', opcoes); liga('bObservar', observar); $('bDescartar').onclick = descartar; liga('bPular', () => proxCena()); liga('oVolta', fecharOpcoes); liga('oSai', () => { $('opcoes').hidden = true; inicio(); });
  liga('oVibra', () => { Comum.alternar(); opcoes(); });
  liga('oSom', () => { Comum.mutar(!Comum.mudo); opcoes(); }); liga('oMusica', () => { Som.trocarMusica(); opcoes(); }); liga('oIdioma', () => { Comum.trocarIdioma(Comum.idioma === 'pt' ? 'en' : 'pt'); opcoes(); });
  window.pausar = () => { soltar(); if (modo === 'jogo') opcoes(); parado = true; if (quadro) cancelAnimationFrame(quadro); quadro = 0; Som.calar(); };
  window.retomar = () => { parado = false; if (modo === 'inicio' || modo === 'parede') Som.sala(); if (modo === 'rolo') Som.ligar(); acordar(); };
  window.voltar = () => { if (!$('opcoes').hidden) { fecharOpcoes(); return true; } if (modo === 'jogo') { opcoes(); return true; } if (modo !== 'inicio') { inicio(); return true; } return false; };
  Comum.usarTextos(TEXTOS); window.Casca?.cor?.('#0d0906'); addEventListener('resize', medir); inicio(); $('grao').style.backgroundImage = `url(${Cena.graoURL()})`; if ((window.NOVAS || []).includes('n-parede')) $('parede').style.background = '#160d07 url(arte/n-parede.webp) 50% 78px/cover local'; Promise.all([Cena.carregar(), document.fonts?.load('20px Limelight').catch(() => {}), document.fonts?.load('20px Bilhete').catch(() => {})]).then(acordar);
})();
