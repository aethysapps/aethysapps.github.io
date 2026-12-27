// Screens, input, effects. Rules live in regras.js, pixels in motor.js, sound in som.js.
(() => {
  'use strict';
  const M = Motor, R = Regras, t = Comum.t, canvas = document.getElementById('tela'), toques = document.getElementById('toques'), VOLTA = Math.PI * 2, { lim, dif } = R;
  const A = M.abrir(ARTE, (k) => /^(esq|mor|mon|urn|cav|esp|cov|aba|rei)(-atq)?$|^(candelabro|ossos|tumulo|i-)/.test(k)); A.t2b.vivo = true;
  const P = Object.assign({ vibra: true, balanco: !Comum.calmo(), giro: 3 }, Comum.ls.ler('nsc.prefs', {})), rec = Object.assign({ pontos: 0, andar: 0, vitorias: 0, jur: 0 }, Comum.ls.ler('nsc.rec', {})), achados = Object.assign({ r: [], a: ['besta'], i: [], arsenal: ['besta'] }, Comum.ls.ler('nsc.achados', {})), dicas = Comum.ls.ler('nsc.dicas', {});
  const grava = () => { Comum.ls.gravar('nsc.prefs', P); Comum.ls.gravar('nsc.rec', rec); Comum.ls.gravar('nsc.achados', achados); Comum.ls.gravar('nsc.dicas', dicas); };
  const viu = (g, k) => { if (!achados[g].includes(k)) { achados[g].push(k); grava(); return true; } return false; };
  const vib = (ms, f) => P.vibra && Comum.vibrar(ms, f);
  let tela = 'titulo', veio = 'titulo', J = null, relogio = 0, tTela = 0;
  const ir = (n) => { tela = n; tTela = 0; foco = null; };

  // ------------------------------------------------------------------ buttons: drawn as pixels, touched as real (invisible) DOM buttons
  const els = new Map(); let foco = null, quadro = 0;
  function zona(id, x, y, w, h, rotulo, acao) {
    let e = els.get(id); if (!e) { const b = document.createElement('button'); b.type = 'button'; toques.appendChild(b); e = { b, r: '' }; els.set(id, e); b.addEventListener('pointerdown', () => { foco = id; }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => { if (foco === id) foco = null; }); b.addEventListener('click', () => { Som.toque(); vib(10, 80); e.acao(); }); }
    e.acao = acao; e.q = quadro; const k = M.escala, r = [x * k, y * k, w * k, h * k].map((v) => v.toFixed(1)).join(); if (r !== e.r) { e.r = r; const s = e.b.style; s.left = x * k + 'px'; s.top = y * k + 'px'; s.width = w * k + 'px'; s.height = h * k + 'px'; } if (e.rotulo !== rotulo) { e.rotulo = rotulo; e.b.setAttribute('aria-label', rotulo); e.b.dataset.id = id; }
    return foco === id;
  }
  function varrer() { for (const [k, e] of els) if (e.q !== quadro) { e.b.remove(); els.delete(k); } }
  /** carved slab; forte = bone (main action), else dark stone */
  function laje(x, y, w, h, ap, forte) { const c = forte ? [8, 9, 6, 7] : [3, 5, 1, 2]; if (!ap) M.ret(x + 1, y + h, w - 2, 2, forte ? 12 : 0); const Y = ap ? y + 2 : y; M.ret(x + 1, Y, w - 2, h, c[0]); M.ret(x, Y + 1, w, h - 2, c[0]); M.ret(x + 1, Y, w - 2, 1, c[1]); M.ret(x, Y + 1, 1, h - 3, c[1]); M.ret(x + 1, Y + h - 2, w - 2, 1, c[3]); M.ret(x + 1, Y + h - 1, w - 2, 1, c[2]); M.ret(x + w - 1, Y + 1, 1, h - 2, c[2]); return Y; }
  function botao(id, s, x, y, w, h, acao, forte) { x |= 0; y |= 0; w |= 0; const ap = zona(id, x, y, w, h + 2, s, acao), Y = laje(x, y, w, h, ap, forte); if (forte && M.largura(s, 'sub') < w - 8) M.texto(s, x + w / 2, Y + ((h - 14) >> 1) - 5, 20, { f: 'sub', al: 'c' }); else M.texto(s, x + w / 2, Y + ((h - 7) >> 1) - 3, forte ? 20 : 8, { al: 'c', sombra: forte ? null : 1 }); }
  function icone(id, rot, x, y, l, acao, desenho) { const ap = zona(id, x - 2, y - 2, l + 4, l + 4, rot, acao), Y = laje(x, y, l, l, ap); desenho(x + (l >> 1), Y + (l >> 1)); }
  const PIX = (s) => s.split('/'); function forma(f, x, y, cores) { f.forEach((l, j) => { for (let i = 0; i < l.length; i++) { const c = cores[l[i]]; if (c != null) M.ret(x + i, y + j, 1, 1, c); } }); }
  const CORACAO = PIX('.aa.aa./abaaaaa/aaaaaaa/aaaaaaa/.aaaca./..aca../...a...'), PAUSA = PIX('aa..aa/aa..aa/aa..aa/aa..aa/aa..aa/aa..aa/aa..aa'), LIVRO = PIX('aaaa.aaaa/abba.abba/aaaa.aaaa/abba.abba/aaaa.aaaa/abba.abba/aaaa.aaaa/...aaa...'), RODA = PIX('...aaa.../.a.aaa.a./..aaaaa../aaa...aaa/aaa...aaa/aaa...aaa/..aaaaa../.a.aaa.a./...aaa...'), DUV = PIX('.aaaa./aa..aa/....aa/...aa./..aa../....../..aa..'), ESQ = PIX('...a/..aa/.aaa/aaaa/.aaa/..aa/...a'), DIR = PIX('a.../aa../aaa./aaaa/aaa./aa../a...'), ESCUDINHO = PIX('aaaaa/abbba/abbba/.aba./..a..');
  const setaE = (x, y) => forma(ESQ, x - 2, y - 3, { a: 8 }), setaD = (x, y) => forma(DIR, x - 2, y - 3, { a: 8 });

  // ------------------------------------------------------------------ input: one finger
  const dedo = { on: false, id: null, x: 0, x0: 0, dx: 0, borda: false, teclas: new Set() };
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); if (dedo.on) return; dedo.on = true; dedo.id = e.pointerId; dedo.x = dedo.x0 = e.clientX; dedo.y = e.clientY; dedo.dx = 0; dedo.borda = false; try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic event */ } });
  canvas.addEventListener('pointermove', (e) => { if (!dedo.on || e.pointerId !== dedo.id) return; dedo.dx += e.clientX - dedo.x; dedo.x = e.clientX; dedo.y = e.clientY; if (Math.abs(dedo.x - dedo.x0) > M.CW * M.escala * 0.2) dedo.borda = true; });
  const solta = (e) => { if (e.pointerId === dedo.id) { dedo.on = false; dedo.id = null; } }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(n, solta);
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { window.voltar(); return; } if (['ArrowLeft', 'ArrowRight', 'ArrowUp', ' ', 'w', 'a', 'd'].includes(e.key) && tela === 'jogo') { dedo.teclas.add(e.key); e.preventDefault(); } }); addEventListener('keyup', (e) => dedo.teclas.delete(e.key)); addEventListener('blur', () => dedo.teclas.clear());
  let piloto = null; // the test robot drives here
  function entrada(dt) {
    if (piloto) return piloto(J, dt); const T = dedo.teclas, tec = T.size > 0, larg = M.CW * M.escala; let g = dedo.dx / larg * (1.5 + P.giro * 0.42); dedo.dx = 0;
    if (dedo.on && dedo.borda) { const q = (dedo.x - M.X0 * M.escala) / larg; if (q > 0.86) g += lim((q - 0.86) * 16, 0, 2.3) * dt; else if (q < 0.14) g -= lim((0.14 - q) * 16, 0, 2.3) * dt; }
    if (T.has('ArrowLeft') || T.has('a')) g -= 2 * dt; if (T.has('ArrowRight') || T.has('d')) g += 2 * dt; return { toque: dedo.on || tec, giro: g };
  }

  // ------------------------------------------------------------------ effects
  let part = [], mortos = [], congela = 0, chute = 0, recuo = 0, treme = 0, brilho = 0, fl = null, avisos = [], faixa = null, escudoY = 0, armaY = 1, feixe = 0, critT = 0, queda = 0, lento = false, ultimoPasso = 0, tiqueS = 99, coracaoT = 0, tensao = 0, marcaX = 0, saiu = 0;
  const clarao = (rgb, k, d) => { if (!fl || k >= fl.k * (fl.t / fl.d)) fl = { rgb, k, d, t: d }; };
  const avisa = (s, c = 8, d = 1.5) => { avisos = avisos.filter((a) => a.s !== s); avisos.push({ s, c, t: d }); if (avisos.length > 2) avisos.shift(); };
  function po(x, y, z, n, c, f = 1.6, op = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * VOLTA, v = Math.random() * f; part.push({ ponto: true, x: x + Math.cos(a) * 0.08, y: y + Math.sin(a) * 0.08, z: z + (Math.random() - 0.5) * (op.alt || 0.2), vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: (op.sobe ?? 1.4) * Math.random(), g: op.g ?? 5, c: Array.isArray(c) ? c[Math.random() * c.length | 0] : c, t: (op.d || 0.7) * (0.5 + Math.random() * 0.8), tam: op.tam || 0.022, luz: op.luz }); } if (part.length > 700) part.splice(0, part.length - 700); }
  function virarPo(e) { // the body falls apart in its own pixels
    const im = A[e.tipo], alt = im.h / 64, esc = e.d.chefe ? 1 : 1, nx = -Math.sin(J.ang), ny = Math.cos(J.ang), n = e.d.chefe ? 420 : 130; for (let i = 0; i < n; i++) { const u = Math.random() * im.w | 0, v = Math.random() * im.h | 0, c = im.d[v * im.w + u]; if (c >= 254) continue; const l = (u - im.w / 2) / 64 * esc, a = J.ang + (Math.random() - 0.5) * 2; part.push({ ponto: true, x: e.x + nx * l, y: e.y + ny * l, z: (e.z || 0) + alt * (1 - v / im.h), vx: Math.cos(a) * Math.random() * 1.3 + nx * l * 2, vy: Math.sin(a) * Math.random() * 1.3 + ny * l * 2, vz: Math.random() * 1.6, g: 5.5, c, t: 0.5 + Math.random() * 0.8, tam: 0.024 }); }
    mortos.push({ im: A[e.tipo + '-atq'] || im, x: e.x, y: e.y, z: e.z || 0, t: 0, d: e.d.chefe ? 1.3 : 0.38 });
  }
  function eventos(ev) {
    for (const v of ev) switch (v.t) {
      case 'andar': faixa = { s: t('andar', { n: J.andar }), sub: J.maldicao ? t('m-' + J.maldicao) : '', t: 99 }; break;
      case 'comeca': if (faixa) faixa.t = 0.7; break;
      case 'tiro': {
        Som[v.arma](); const forte = v.forte; recuo = v.arma === 'lanterna' ? 0.12 : forte ? 1.4 : 1; if (v.arma !== 'lanterna') { chute = Math.max(chute, { besta: 5, bacamarte: 13, sino: 5, cinzel: 2, espelho: 8 }[v.arma] * (forte ? 1.4 : 1)); brilho = v.arma === 'bacamarte' ? 1.25 : v.arma === 'espelho' ? 0.9 : v.arma === 'sino' ? 0.55 : 0.2; vib({ besta: 16, bacamarte: 34, sino: 24, cinzel: 8, espelho: 28 }[v.arma], v.arma === 'bacamarte' ? 230 : 140); } else brilho = 0.35 + Math.random() * 0.2;
        const c = Math.cos(J.ang), s = Math.sin(J.ang), px = J.x + c * 0.3 - s * 0.06, py = J.y + s * 0.3 + c * 0.06, voa = (a, vel, cor, z = 0.36, luz = true, tam = 0.02, vz = 0.25) => part.push({ ponto: true, x: px, y: py, z, vx: Math.cos(a) * vel, vy: Math.sin(a) * vel, vz, g: 0, c: cor, t: Math.min(0.6, v.d / vel), tam, luz });
        if (v.arma === 'besta' || v.arma === 'cinzel') { const alvoA = v.alvo ? Math.atan2(v.alvo.y - py, v.alvo.x - px) : J.ang; for (let i = 0; i < 7; i++) { voa(alvoA, 17 + i * 0.6, i > 4 ? 9 : 14, 0.36, true, 0.02, 2.2 / Math.max(1, v.d) + 0.4); } }
        if (v.arma === 'bacamarte') { for (let i = 0; i < 34; i++) voa(J.ang + (Math.random() - 0.5) * 0.75, 7 + Math.random() * 7, [9, 8, 31, 17][i & 3], 0.4, true, 0.018, (Math.random() - 0.3) * 1.6); po(px + c * 0.3, py + s * 0.3, 0.42, 10, [6, 5, 7], 0.7, { g: -0.6, d: 0.9, tam: 0.05 }); }
        if (v.arma === 'sino') for (let i = 0; i < 46; i++) voa(J.ang + (i / 45 - 0.5) * 2.4, 9, i & 1 ? 16 : 15, 0.45, true, 0.02, 0), part[part.length - 1].t = 0.42;
        if (v.arma === 'lanterna') for (let i = 0; i < 7; i++) { voa(J.ang + (Math.random() - 0.5) * 0.3, 5.5 + Math.random() * 3, [17, 16, 18, 18, 19][Math.random() * 5 | 0], 0.36, true, 0.05, 0.3 + Math.random() * 0.4); part[part.length - 1].t = 0.25 + Math.random() * 0.2; }
        if (v.arma === 'espelho') feixe = 0.16; break; }
      case 'acerto': if (J.arma !== 'lanterna' || v.area || v.critico) Som.acerto(v.critico); po(v.x, v.y, 0.65 + (v.e.z || 0) * 0.4, v.critico ? 16 : 7, v.critico ? [17, 9, 16] : [8, 7, 6], v.critico ? 2.8 : 1.9, { luz: v.critico, tam: 0.024 }); if (J.arma !== 'lanterna') congela = Math.max(congela, v.critico ? 0.055 : 0.028); if (v.critico && !v.area) critT = 0.3; break;
      case 'tinido': Som.tinido(); po(v.e.x, v.e.y, 0.6, 6, [17, 9], 2.4, { luz: true }); break;
      case 'morte': Som.morte(v.e.d.chefe); virarPo(v.e); congela = Math.max(congela, v.e.d.chefe ? 0.22 : 0.06); vib(v.e.d.chefe ? 160 : 26, 190); if (v.e.d.chefe) { clarao([255, 246, 220], 0.85, 0.7); treme = 1; } viu('i', v.e.tipo); break;
      case 'explode': Som.explode(); po(v.x, v.y, 0.5, 60, [17, 16, 18, 19, 5], 4, { luz: true, tam: 0.04, g: 2, alt: 0.6 }); brilho = Math.max(brilho, 0.8); treme = Math.max(treme, 0.6); break;
      case 'prepara': { Som.prepara(v.e.tipo); viu('i', v.e.tipo); const d = Math.hypot(v.e.x - J.x, v.e.y - J.y); if (!dicas.escudo && d < 2.3 && v.e.visto && !v.e.d.chefe && v.e.tipo !== 'mon' && v.e.tipo !== 'urn') lento = v.e; break; }
      case 'golpe': Som.golpe(); if (v.golpe === 'pancada') { Som.explode(); treme = 0.8; vib(60, 200); } break; case 'pancada': Som.explode(); treme = 0.8; break;
      case 'bola': Som.bola(); break; case 'estoura': Som.estoura(); po(v.x, v.y, 0.55, 8, [18, 16, 19], 1.6, { luz: true }); break;
      case 'acorda': if (!dicas.mira) { dicas.mira = 1; grava(); dica(t('dicaMira'), 3.6); } break;
      case 'chefe': Som.chefe(); faixa = { s: t('i-' + v.e.tipo), t: 2.4, chefe: true }; vib(120, 200); treme = 0.7; viu('i', v.e.tipo); break;
      case 'surge': po(v.e.x, v.e.y, 0.5, 40, [30, 29, 5], 1.6, { luz: true, alt: 1 }); Som.bola(); break;
      case 'ergue': Som.ergue(); vib(8, 90); break; case 'baixa': Som.baixa(); break;
      case 'espinhos': Som.bloqueio(); treme = Math.max(treme, 0.4); vib(20, 160); break;
      case 'carga': Som.carga(); vib(14, 120); clarao([255, 229, 138], 0.18, 0.25); break;
      case 'aparo': Som.aparo(); vib(40, 220); congela = 0.1; clarao([195, 236, 216], 0.3, 0.16); avisa(t('aparo'), 31, 0.8); po(J.x + Math.cos(J.ang) * 0.5, J.y + Math.sin(J.ang) * 0.5, 0.5, 26, [31, 9, 30], 3, { luz: true }); escudoY -= 0.16; dicas.escudo = 1; grava(); break;
      case 'bloqueio': Som.bloqueio(); vib(30, 180); congela = 0.05; treme = Math.max(treme, 0.45); escudoY += 0.22; po(J.x + Math.cos(J.ang) * 0.5, J.y + Math.sin(J.ang) * 0.5, 0.45, 12, [14, 7, 13], 2.4); dicas.escudo = 1; grava(); break;
      case 'quebra': Som.quebra(); avisa(t('quebra'), 18); vib(80, 230); break; case 'reflete': Som.bola(); break;
      case 'dano': Som.dano(); vib(90, 255); clarao(v.tipo === 'treva' ? [71, 19, 60] : [184, 40, 30], 0.62, 0.4); treme = 1; congela = Math.max(congela, 0.07); break;
      case 'rouba': avisa('-6 s', 16); break; case 'sal': po(J.x, J.y, 0.4, 70, [9, 8, 31], 6, { luz: true, g: 1 }); Som.explode(); break;
      case 'moeda': Som.moeda(); vib(4, 60); break; case 'cura': if (v.n) { Som.cura(); clarao([124, 192, 100], 0.3, 0.4); } break;
      case 'bau': Som.bau(); vib(24, 150); po(v.x, v.y, 0.4, 40, [17, 16, 9], 1.8, { luz: true, sobe: 2.6 }); if (v.que !== 'reliquia') avisa(t(v.que === 'cura' ? 'bauCura' : v.que === 'areia' ? 'bauAreia' : 'bauMoedas'), 17, 2); break;
      case 'achou': viu('r', v.r); avisa(t('achou', { n: t('r-' + v.r) }), 17, 2.8); break;
      case 'lasca': { const a = Math.atan2(v.para.y - v.de.y, v.para.x - v.de.x), d = Math.hypot(v.para.x - v.de.x, v.para.y - v.de.y); for (let i = 0; i < 6; i++) part.push({ ponto: true, x: v.de.x, y: v.de.y, z: 0.6, vx: Math.cos(a) * (12 + i), vy: Math.sin(a) * (12 + i), vz: 0, g: 0, c: 16, t: d / 14, tam: 0.02, luz: true }); break; }
      case 'portas': Som.portas(); vib(70, 160); treme = 0.4; if (!dicas.porta) { dicas.porta = 1; grava(); dica(t('dicaPorta'), 4); } break;
      case 'treva': Som.treva(); avisa(t('treva'), 18, 2.6); vib(140, 200); break; case 'renasce': Som.reliquia(); clarao([255, 246, 220], 0.9, 0.9); avisa(t('renasce'), 17, 2.6); break;
      case 'entra': Som.entra(); saiu = 0.75; dedo.on = false; if (J.M.chefe) for (const a of J.armasUsadas) if (!achados.arsenal.includes(a)) { achados.arsenal.push(a); grava(); } break;
      case 'fim': Som.derrota(); queda = 0.01; break; case 'vitoria': clarao([255, 246, 220], 1, 1.4); break;
    }
  }
  let dicaAtual = null; const dica = (s, d) => { dicaAtual = { s, t: d }; };

  // ------------------------------------------------------------------ run control
  function comecar(op) { J = R.nova(op); entrarAndar(); }
  function entrarAndar() { part = []; mortos = []; avisos = []; queda = 0; lento = false; dicaAtual = null; saiu = 0; dedo.on = false; tiqueS = 99; fl = null; escudoY = 0; armaY = 1; Comum.ls.gravar('nsc.partida', R.guardar(J)); viu('a', J.arma); M.acender(J.M, J.M.luzes); faixa = { s: t('andar', { n: J.andar }), sub: J.maldicao ? t('m-' + J.maldicao) : '', t: 99 }; if (!dicas.anda) dica(t('dicaAnda'), 99); ir('jogo'); }
  let fim = null;
  function acabar(venceu) {
    Comum.ls.gravar('nsc.partida', null); fim = { venceu, novo: J.pontos > rec.pontos, jur: 0 }; rec.pontos = Math.max(rec.pontos, J.pontos); rec.andar = Math.max(rec.andar, J.andar); if (venceu) { rec.vitorias++; for (const a of J.armasUsadas) if (!achados.arsenal.includes(a)) achados.arsenal.push(a); if (J.juramento >= rec.jur && rec.jur < 5) { rec.jur++; fim.jur = rec.jur; } }
    if (J.diaria) { const d = Comum.ls.ler('nsc.dia', null), h = Comum.hoje(); if (!d || d.d !== h || d.p < J.pontos) Comum.ls.gravar('nsc.dia', { d: h, p: J.pontos }); } grava(); ir('fim'); if (venceu) Som.vitoria();
  }
  const descer = () => { if (achados.arsenal.length > 1 || rec.jur > 0) ir('preparo'); else comecar({ semente: (Math.random() * 1e9) | 0 }); };

  // ------------------------------------------------------------------ the world on screen
  const TEMA = (a) => (a <= 3 ? 0 : a <= 6 ? 1 : 2), CORP = { arma: [10, 11, 14, 16], cura: [22, 23, 24, 26], risco: [21, 21, 20, 19], aurora: [16, 17, 9, 9] };
  const BOLAS = ['fogo', 'terra', 'areia', 'volta'].reduce((r, n, k) => { const cs = [[17, 16, 18, 19], [14, 13, 12, 11], [17, 16, 15, 14], [9, 31, 30, 29]][k]; r[n] = [0, 1, 2].map((q) => { const w = 19, d = new Uint8Array(w * w).fill(255); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const X = x - 9, Y = y - 9, ra = Math.hypot(X, Y * (Y < 0 ? 0.86 : 1.08)) + Math.sin(Math.atan2(Y, X) * 3 - q * 2.1) * 0.6 + Math.sin(Math.atan2(Y, X) * 8 + q * 3.3) * 0.55; if (ra < 8.5) d[y * w + x] = cs[Math.min(3, ra / 2.2 | 0)]; } return M.contornar({ w, h: w, d }); }); return r; }, {});
  const ICP = { cura: A['i-frasco'], risco: A['i-caveira'] };
  function mundo(dt, vivo) {
    const tema = TEMA(J.andar), n = tema + 1, tex = { parede: A['t' + n], nicho: A['t' + n + 'b'], coluna: A['t' + n], porta: A.porta, chao: A['c' + n], teto: A['t' + n + 'teto'] || A['c' + n] }, spr = [], luzes = [], bal = P.balanco ? Math.sin(J.pos * 4.6) : 0;
    const passoN = Math.floor(J.pos * 1.46); if (vivo && passoN !== ultimoPasso) { ultimoPasso = passoN; Som.passo(passoN); }
    for (const l of J.M.luzes) { spr.push({ im: A.candelabro, x: l.x, y: l.y, minimo: 0.7 }); if (vivo && Math.random() < dt * 3) part.push({ ponto: true, x: l.x, y: l.y, z: 1.25, vx: 0, vy: 0, vz: 0.35, g: -0.2, c: 18, t: 0.7, tam: 0.015, luz: true }); }
    for (const l of J.M.enfeites) spr.push({ im: A[l.tipo], x: l.x, y: l.y, minimo: 0.12, vivo: false });
    const olho = R.tem(J, 'olho');
    for (const e of J.inimigos) {
      const atq = e.est === 'arma' || e.est === 'investe' || (e.est === 'golpe' && e.t > 0.2), im = A[e.tipo + (atq ? '-atq' : '')], prep = e.est === 'arma' ? 1 - e.t / e.tot : 0, anda = e.est === 'anda', ci = Math.sin(e.fase * (e.d.voa ? 9 : 7)); let z = e.z || 0, incl = 0, esc = 1;
      if (e.tipo === 'mor') { z += ci * 0.07; } else if (e.tipo === 'esp' || e.tipo === 'aba') z += Math.sin(e.fase * 2) * 0.04 + 0.03; else if (anda) { incl = ci * im.h * 0.07; z += Math.abs(ci) * 0.035; } if (e.est === 'tonto') incl = Math.sin(e.fase * 14) * 3; if (e.est === 'arma') { esc = 1 + prep * 0.06; if (e.tipo === 'urn') { esc = 1 + prep * 0.35; incl = Math.sin(relogio * 60) * 2; } } if (e.est === 'golpe' && e.t > 0.3 && !e.d.chefe) esc = 1.12;
      const pisca = e.est === 'arma' && (prep > 0.55 ? (relogio * 16 | 0) & 1 : (relogio * 7 | 0) & 1), alvo = e === J.alvo && J.naMira;
      spr.push({ im, x: e.x, y: e.y, z, incl, esc, branco: e.pisca > 0.045 && !e.d.chefe, contorno: e.d.chefe && e.pisca > 0.03 ? 9 : pisca ? 17 : e.est === 'arma' ? 18 : alvo ? 9 : 2, some: e.tipo === 'esp' ? 1 - e.visivel : 0, minimo: e.d.chefe && e.pisca > 0.03 ? 1.15 : e.est === 'dorme' ? 0.26 : 0.4, raioX: olho });
      if (e.queima > 0 && Math.random() < dt * 22) po(e.x, e.y, z + Math.random() * e.d.alt, 1, [17, 16, 18], 0.4, { luz: true, g: -1.6, d: 0.4, tam: 0.035 }); if (e.queima > 0) luzes.push({ x: e.x, y: e.y, r: 1.3, v: 0.5 });
      if (e.est === 'tonto') for (let i = 0; i < 3; i++) { const a = relogio * 6 + i * 2.1; spr.push({ ponto: true, x: e.x + Math.cos(a) * 0.25, y: e.y + Math.sin(a) * 0.25, z: z + e.d.alt + 0.07, c: 17, tam: 0.05, luz: true }); }
    }
    for (const q of mortos) { q.t += dt; spr.push({ im: q.im, x: q.x, y: q.y, z: q.z, morre: q.t / q.d, branco: q.t < 0.05, contorno: 8, minimo: 0.6 }); } mortos = mortos.filter((q) => q.t < q.d);
    for (const p of J.proj) if (!(p.atraso > 0)) { const k = p.refletida ? 'volta' : p.tipo || 'fogo'; spr.push({ im: BOLAS[k][(relogio * 14 | 0) % 3], x: p.x, y: p.y, z: p.z - 0.18, minimo: 1, contorno: k === 'terra' ? 10 : k === 'volta' ? 29 : 19 }); luzes.push({ x: p.x, y: p.y, r: 1.8, v: 0.7 }); if (vivo && Math.random() < 0.6) part.push({ ponto: true, x: p.x, y: p.y, z: p.z, vx: 0, vy: 0, vz: 0.1, g: -0.3, c: k === 'volta' ? 30 : k === 'terra' ? 13 : 18, t: 0.3, tam: 0.03, luz: true }); }
    for (const o of J.ondas) for (let i = 0; i < 60; i++) { const a = i / 60 * VOLTA; spr.push({ ponto: true, x: o.x + Math.cos(a) * o.r, y: o.y + Math.sin(a) * o.r, z: 0.05 + (i % 3) * 0.06, c: [18, 16, 14][i % 3], tam: 0.05, luz: true }); }
    for (const i of J.itens) { const pula = i.tipo === 'bau' ? 0 : 0.12 + Math.abs(Math.sin(i.t * 4)) * 0.08; spr.push({ im: A[i.tipo === 'bau' ? 'i-bau' : i.tipo === 'frasco' ? 'i-frasco' : 'i-moeda'], x: i.x, y: i.y, z: pula, minimo: 0.55, contorno: i.tipo === 'bau' ? 1 : 0 }); if (i.tipo !== 'moeda') luzes.push({ x: i.x, y: i.y, r: 1.2, v: 0.35 }); }
    J.portas.forEach((p) => { const ic = p.tipo === 'arma' ? A['i-arma-' + p.arma] || A['a-' + p.arma] : ICP[p.tipo]; p.abre = J.aberta; p.cores = CORP[p.tipo]; if (J.aberta) luzes.push({ x: p.x + 0.5 + p.nx * 0.7, y: p.y + 0.5 + p.ny * 0.7, r: 1.7, v: 0.6 * J.aberta }); if (ic) spr.push({ im: ic, x: p.x + 0.5 + p.nx * 0.62, y: p.y + 0.5 + p.ny * 0.62, z: 0.52 + Math.sin(relogio * 2 + p.x + p.y) * 0.03, minimo: J.aberta ? 1 : 0.35, contorno: J.aberta ? 0 : 1 }); });
    for (const p of part) { if (vivo) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= p.g * dt; p.z += p.vz * dt; if (p.z < 0.01) { p.z = 0.01; p.vz *= -0.3; p.vx *= 0.5; p.vy *= 0.5; } if (p.z > 1.45) p.t = 0; } } part = part.filter((p) => p.t > 0); for (const p of part) spr.push(p);
    const tr = treme * (P.balanco ? 5 : 1.5), hor = M.H * 0.45 + chute * (P.balanco ? 1 : 0.4) + bal * 1.6 + (Math.random() - 0.5) * tr, escuro = J.tempo <= 0 ? 0.62 : 1, cintila = 0.94 + Math.sin(relogio * 11) * 0.03 + Math.sin(relogio * 27) * 0.03;
    M.cena({ x: J.x, y: J.y, ang: J.ang + (Math.random() - 0.5) * tr * 0.004, hor, olho: Math.max(0.13, 0.54 + Math.abs(bal) * 0.018 - Math.min(1, queda) * 0.45) }, J.M, tex, { tocha: 0.98 * cintila * escuro, alcance: (J.maldicao === 'tocha-fraca' ? 4.6 : R.tem(J, 'coroa') ? 10.5 : 8.2) * escuro + (J.tempo <= 0 ? 0.6 : 0), brilho, tremor: 0.92 + Math.sin(relogio * 9) * 0.05 + Math.sin(relogio * 23) * 0.04 }, luzes, spr, J.portas);
    return hor;
  }
  function maos(dt, hor) {
    const x0 = M.X0, cx = x0 + M.CW / 2, on = J.escudo.on && !J.espera; armaY += ((on || J.fase !== 'joga' ? 1 : 0) - armaY) * Math.min(1, dt * 16); escudoY += ((on ? 1 : 0) - escudoY) * Math.min(1, dt * 22);
    const im = A['a-' + J.arma], bx = P.balanco ? Math.sin(J.pos * 2.3) * 4 : 0, by = P.balanco ? Math.abs(Math.cos(J.pos * 2.3)) * 3 : 0, vis = Math.min(im.h, M.H * 0.31);
    const ax = cx - im.w / 2 + bx + (ANC[J.arma] || 0) + marcaX, ay = M.H - vis + by + armaY * 110 + recuo * 13 + J.mira * -2; const carga = J.carga && ((relogio * 9) | 0) & 1;
    if (recuo > 0.55 && J.arma === 'bacamarte') { const fy = ay + 2, r = 15 * recuo; for (let y = -r | 0; y < r; y++) for (let x = -r | 0; x < r; x++) { const a = Math.atan2(y, x), d = Math.hypot(x, y) * (1 + 0.45 * Math.sin(a * 7 + relogio * 90)); if (d < r) M.ret(cx + (ANC.bacamarte || 0) + x, fy + y, 1, 1, d < r * 0.4 ? 9 : d < r * 0.7 ? 17 : 18); } }
    if (feixe > 0) { const y1 = hor + 2; for (let y = y1 | 0; y < ay + 24; y++) { const k = (y - y1) / Math.max(1, ay + 24 - y1), w = 1 + k * 7 * feixe / 0.16; M.ret(cx - w / 2 + (ax + im.w / 2 - cx) * k, y, w, 1, (y + (relogio * 60 | 0)) & 1 ? 31 : 9); } }
    if (armaY < 0.98) { if (carga) for (const [a, b] of [[-1, 0], [1, 0], [0, -1]]) M.blit(im, ax + a, ay + b, { sil: J.carga === 'paciencia' ? 17 : 31 }); M.blit(im, ax, ay, { n: Math.min(1.1, 0.86 + brilho * 0.3) }); }
    if (escudoY > 0.03) { const s = A.escudo, sy = M.H - escudoY * Math.min(s.h - 10, M.H * 0.36) ; M.blit(s, cx - s.w / 2, sy, { n: 0.95 }); const g = J.escudo.guarda; for (let i = 0; i < 3; i++) forma(ESCUDINHO, cx - 11 + i * 9, sy - 9, { a: g > i + 0.5 ? 8 : 3, b: g > i + 0.5 ? 24 : 1 }); }
  }
  const ANC = { besta: 0, bacamarte: 0, sino: 26, lanterna: 26, cinzel: 24, espelho: 26 };
  const VIDRO = [7, 7, 7, 7, 6, 6, 5, 4, 3, 2, 1, 1, 2, 3, 4, 5, 6, 6, 7, 7, 7, 7];
  function ampulheta(cx, y, f, corre) {
    const baixo = J.tempo < 15 && ((relogio * 4) | 0) & 1; M.ret(cx - 10, y - 1, 21, 28, 0); M.ret(cx - 9, y, 19, 2, 14); M.ret(cx - 9, y + 1, 19, 1, 12); M.ret(cx - 9, y + 24, 19, 2, 14); M.ret(cx - 9, y + 25, 19, 1, 12); M.ret(cx - 9, y + 2, 1, 22, 13); M.ret(cx + 9, y + 2, 1, 22, 13);
    for (let i = 0; i < 22; i++) { const h = VIDRO[i], yy = y + 2 + i; M.ret(cx - h, yy, h * 2 + 1, 1, 27); M.ret(cx - h - 1, yy, 1, 1, 7); M.ret(cx + h + 1, yy, 1, 1, 6); const cor = baixo ? 19 : 16; if (i < 11) { if (i >= 11 - Math.ceil(f * 10)) M.ret(cx - h, yy, h * 2 + 1, 1, i === 11 - Math.ceil(f * 10) ? 17 : cor); } else if (i - 11 >= f * 10 + 0.5) M.ret(cx - h, yy, h * 2 + 1, 1, i === 21 ? 15 : cor); }
    if (f > 0 && corre) for (let i = 9; i < 21; i++) if ((i + (relogio * 24 | 0)) % 3) M.ret(cx, y + 2 + i, 1, 1, 17); M.ret(cx - 5, y + 4, 1, 4, 30);
  }
  function hud(hor, dt) {
    const x0 = M.X0, cw = M.CW, cx = x0 + (cw >> 1), y = 7;
    for (let i = 0; i < J.vidaMax; i++) { const X = x0 + 7 + (i % 4) * 10, Y = y + (i / 4 | 0) * 10, cheio = i < J.vida, bate = J.vida === 1 && cheio && (relogio * 3 | 0) & 1; M.ret(X - 1, Y, 9, 6, 0); M.ret(X, Y - 1, 7, 9, 0); forma(CORACAO, X, Y, cheio ? { a: bate ? 18 : 19, b: 9, c: 20 } : { a: 3, b: 4, c: 2 }); }
    ampulheta(cx, 6, J.tempo / J.tempoMax, !J.espera); const s = String(Math.ceil(J.tempo)); M.texto(s, cx, 33, J.tempo < 15 ? 18 : 9, { al: 'c', sombra: 0, contorno: true });
    // needle: where the way out is
    const a = dif(J.aberta ? Math.atan2(J.portas[J.portas.length >> 1].y + 0.5 - J.y, J.portas[J.portas.length >> 1].x + 0.5 - J.x) : R.rumo(J, J.x, J.y), J.ang), nx = Math.sin(a), ny = -Math.cos(a), ax = cx + 21, ay = 20; for (let i = -4; i <= 5; i++) { M.ret(ax + nx * i - 1, ay + ny * i - 1, 3, 3, 0); } for (let i = -4; i <= 5; i += 0.5) M.ret(Math.round(ax + nx * i), Math.round(ay + ny * i), 1, 1, i > 0 ? 17 : 5); M.ret(ax + Math.round(nx * 3 - ny), ay + Math.round(ny * 3 + nx), 1, 1, 17); M.ret(ax + Math.round(nx * 3 + ny), ay + Math.round(ny * 3 - nx), 1, 1, 17);
    const xm = x0 + cw - 30; M.texto(J.moedas, xm - 3, 6, 8, { al: 'd', sombra: 0, contorno: true });
    icone('pausa', t('pausa'), x0 + cw - 27, 5, 22, () => { veio = 'jogo'; ir('pausa'); }, (X, Y) => forma(PAUSA, X - 3, Y - 3, { a: 8 }));
    // crosshair: the brackets close while the aim settles
    if (J.fase === 'joga' && !J.escudo.on) { const g = Math.round(9 - J.mira * 5), Y = Math.round(hor) + 1, c = critT > 0 ? 17 : J.naMira ? 9 : 6, cr = J.naMira && J.erro < J.largura * 0.36 + 0.008 && !R.ARMAS[J.arma].cone; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const X = cx + i * g, W = Y + j * g; M.ret(Math.min(X, X - i * 3), W + 1, 4, 1, 0); M.ret(Math.min(X, X - i * 3), W, 4, 1, c); M.ret(X, Math.min(W, W - j * 3), 1, 4, c); } M.ret(cx, Y, 1, 1, cr ? 17 : c); if (cr) { M.ret(cx - 1, Y, 3, 1, 17); M.ret(cx, Y - 1, 1, 3, 17); } }
    // threats out of sight
    for (const e of J.inimigos) { if (e.est === 'dorme') continue; const d = Math.hypot(e.x - J.x, e.y - J.y), er = dif(Math.atan2(e.y - J.y, e.x - J.x), J.ang); if (Math.abs(er) < 0.56 || d > 4.5) continue; const arma = e.est === 'arma', lado = er > 0 ? 1 : -1, X = lado > 0 ? x0 + cw - 9 : x0 + 5, Y = Math.round(hor) - 3 + Math.round(Math.min(1, (Math.abs(er) - 0.56) / 2.2) * 50); if (arma && (relogio * 12 | 0) & 1) continue; const c = arma ? 17 : 19; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) forma(lado > 0 ? DIR : ESQ, X + i, Y + j, { a: 0 }); forma(lado > 0 ? DIR : ESQ, X, Y, { a: c }); }
    // boss life
    const ch = J.inimigos.find((e) => e.d.chefe && e.est !== 'dorme'); let ya = 50; if (ch) { const w = cw - 40; M.ret(x0 + 19, 50, w + 2, 7, 0); M.ret(x0 + 20, 51, w, 5, 21); M.ret(x0 + 20, 51, w * Math.max(0, ch.vida / ch.vidaMax), 5, 19); M.ret(x0 + 20, 51, w * Math.max(0, ch.vida / ch.vidaMax), 1, 18); ya = faixa?.chefe ? 92 : 62; }
    for (const q of avisos) { q.t -= dt; if (q.t > 0.18 || (relogio * 20 | 0) & 1) M.texto(q.s, cx, ya, q.c, { al: 'c', sombra: 0, contorno: true }); ya += 13; } avisos = avisos.filter((q) => q.t > 0);
    // door in front of you
    if (J.aberta >= 1 && J.fase === 'joga' && !dicaAtual) { let m = null, md = 0.36; for (const p of J.portas) { const d = Math.hypot(p.x + 0.5 - J.x, p.y + 0.5 - J.y), er = Math.abs(dif(Math.atan2(p.y + 0.5 - J.y, p.x + 0.5 - J.x), J.ang)); if (d < 6 && er < md) { md = er; m = p; } } if (m) { const nome = m.tipo === 'arma' ? t('a-' + m.arma) + (m.arma === J.arma ? ' +' : '') : m.tipo === 'cura' ? t('pCura') : m.tipo === 'risco' ? t('pRisco') : t('pAurora'); placa(nome, cx, Math.round(hor + M.H * 0.13), CORP[m.tipo][3]); } }
    if (faixa) { faixa.t -= J.espera ? 0 : dt; if (faixa.t <= 0) faixa = null; else { const f = faixa.chefe ? 'sub' : 'titulo', y0 = faixa.chefe ? 66 : Math.round(M.H * 0.2); const som = faixa.t < 0.35 && (relogio * 24 | 0) & 1; if (!som) { M.texto(faixa.s, cx, y0, 8, { f, al: 'c', sombra: 0, contorno: true, grad: faixa.chefe ? [17, 16, 15] : [9, 8, 8, 7, 6] }); if (faixa.sub) M.texto(faixa.sub, cx, y0 + 44, 18, { al: 'c', sombra: 0, contorno: true }); } } }
    if (dicaAtual) { if (!J.espera) dicaAtual.t -= dt; if (dicaAtual.t <= 0) dicaAtual = null; else cartela(dicaAtual.s, cx, Math.round(M.H * 0.64), dicaAtual.forte); }
    if (J.espera) { if (dicas.anda) placa(t('toque'), cx, Math.round(M.H * 0.6), 8); else { const k = Math.sin(relogio * 2.4) * 26; maozinha(cx + k, Math.round(M.H * 0.8)); } }
  }
  const MAO = PIX('...aa...../..abba..../..abba..../..abba..../..abbaaa../..abbabbaa/aaabbabbab/abbbbbbbab/abbbbbbbbb/.abbbbbbbb/..abbbbbbb/..abbbbbba/...abbbba.');
  function maozinha(x, y) { M.ret(x - 14, y + 1, 29, 1, 5); forma(MAO, x - 4, y, { a: 0, b: 9 }); }
  function placa(s, cx, y, c) { const w = M.largura(s) + 14; M.ret(cx - w / 2, y - 3, w, 17, 0); M.ret(cx - w / 2 + 1, y - 2, w - 2, 15, 2); M.ret(cx - w / 2 + 1, y - 2, w - 2, 1, 4); M.texto(s, cx, y, c, { al: 'c', sombra: 0 }); }
  function cartela(s, cx, y, forte) { const w = Math.min(M.CW - 16, 168), L = M.quebra(s, w - 14), h = L.length * 12 + 8; M.ret(cx - w / 2, y, w, h, 0); M.ret(cx - w / 2 + 1, y + 1, w - 2, h - 2, forte ? 20 : 2); M.ret(cx - w / 2 + 1, y + 1, w - 2, 1, forte ? 18 : 4); L.forEach((l, i) => M.texto(l, cx, y + 3 + i * 12, forte ? 17 : 9, { al: 'c', sombra: 0 })); }

  // ------------------------------------------------------------------ screens
  function cenarioLateral() { if (M.X0 <= 0) return; const p = A.t1, n = A.t1b; for (let y = 0; y < M.H; y += 96) for (let x = 0, i = 0; x < M.X0; x += 64, i++) { const im = (i * 7 + y / 96 * 3) % 5 === 2 ? n : p; M.blit(im, M.X0 - 64 - x, y); M.blit(im, M.X0 + M.CW + x, y); } const L = M.X0, c = 0.94 + Math.sin(relogio * 9) * 0.04, f = (x, y) => { const d = x < L ? L - x : x - L - M.CW, dy = Math.abs(y - M.H * 0.45) / M.H; return Math.max(0.05, (0.62 - d / 210 - dy * 0.55) * c) + (d < 5 ? -0.35 : 0); }; M.escurece(0, 0, L, M.H, f); M.escurece(L + M.CW, 0, L + 1, M.H, f); M.ret(L - 2, 0, 2, M.H, 0); M.ret(L + M.CW, 0, 2, M.H, 0); }
  let lateral = null; // painted once per size, the torch flicker is not worth a full repaint
  function lados() { if (M.X0 <= 0) return; if (!lateral || lateral.length !== M.buf.length) { cenarioLateral(); lateral = M.buf.map((c) => c + 32); } const b = M.buf, W = M.W, a = M.X0, z = a + M.CW; for (let y = 0; y < M.H; y++) { const o = y * W; b.set(lateral.subarray(o, o + a), o); b.set(lateral.subarray(o + z, o + W), o + z); } }
  function pintura(nome, dy = 0) { const s = A[nome], x0 = M.X0, x = (s.w - M.CW) >> 1, y = Math.max(0, Math.round((s.h - M.H) * dy)); if (s.w >= M.CW) M.blit(s, x0, Math.max(0, M.H - s.h) * 0, { x0: x, y0: y, w: M.CW, h: Math.min(s.h - y, M.H) }); else M.blit(s, x0 - x, 0); }
  function parede(n = 1, claro = 0.42) { const im = A['t' + n]; for (let y = 0; y < M.H; y += 96) for (let x = 0; x < M.CW; x += 64) M.blit(im, M.X0 + x, y, { w: Math.min(64, M.CW - x) }); const cx = M.X0 + M.CW / 2, cy = M.H * 0.36; M.escurece(M.X0, 0, M.CW, M.H, (x, y) => claro - Math.hypot((x - cx) / M.CW, (y - cy) / M.H) * 0.42); }
  function cabeca(s) { M.texto(s, M.X0 + M.CW / 2, 8, 8, { f: 'sub', al: 'c', sombra: 0, contorno: true, grad: [9, 8, 8, 7] }); }
  const faiscas = []; function cinzas(dt, cores = [16, 15, 18]) { if (faiscas.length < 26 && Math.random() < dt * 9) faiscas.push({ x: Math.random() * M.CW, y: M.H + 2, v: 9 + Math.random() * 16, f: Math.random() * 9, c: cores[Math.random() * cores.length | 0] }); for (const f of faiscas) { f.y -= f.v * dt; f.f += dt; M.ret(M.X0 + f.x + Math.sin(f.f * 1.3) * 5, f.y, 1, 1, f.y < M.H * 0.4 ? 13 : f.c); } for (let i = faiscas.length; i--;) if (faiscas[i].y < M.H * 0.16) faiscas.splice(i, 1); }
  const numero = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, Comum.idioma === 'pt' ? '.' : ',');
  const T = {
    titulo(dt) {
      const x0 = M.X0, cw = M.CW, cx = x0 + cw / 2, H = M.H, topoT = Math.max(4, Math.min(26, (H - 262) * 0.2 | 0)), im = A.capa, desce = topoT + 32; for (let y = 0; y < H; y++) M.blit(im, x0, y, { x0: Math.max(0, (im.w - cw) >> 1), y0: Math.max(0, Math.min(im.h - 1, y - desce)), w: cw, h: 1 }); const salvo = Comum.ls.ler('nsc.partida', null); M.escurece(x0, H - 116, cw, 116, (x, y) => 1 - (y - H + 116) / 100); M.escurece(x0, 0, cw, desce + 60, (x, y) => 0.3 + Math.min(1, y / (desce + 60)) * 0.7); cinzas(dt);
      const y0 = topoT; ['Ninety', 'Second', 'Crypt'].forEach((s, i) => M.texto(s, cx, y0 + i * 32, 8, { f: 'titulo', al: 'c', sombra: 0, contorno: true, grad: [9, 9, 9, 8, 8, 7, 15, 14] }));
      const L = Math.min(cw - 24, 160), x = cx - L / 2; let y = H - 88; if (rec.pontos) M.texto(t('recorde', { n: numero(rec.pontos) }), cx, y - 17, 17, { al: 'c', sombra: 0, contorno: true });
      if (salvo) botao('continuar', t('continuar', { n: salvo.andar }), x, y, L, 28, () => { try { J = R.carregar(salvo); entrarAndar(); } catch { Comum.ls.gravar('nsc.partida', null); } }, true); else botao('descer', t('descer'), x, y, L, 28, descer, true);
      y += 34; const h = Comum.hoje(), d = Comum.ls.ler('nsc.dia', null), feito = d && d.d === h; const m = (L - 3 * 25) - 2; if (salvo) { botao('nova', t('nova'), x, y, (L >> 1) - 2, 22, descer); botao('dia', t('dia'), x + (L >> 1) + 1, y, (L >> 1) - 1, 22, diaria); } else botao('dia', feito ? t('diaFeita', { n: numero(d.p) }) : t('dia'), x, y, L, 22, diaria);
      y += 27; const l = (L - 8) / 3 | 0; [['codice', LIVRO, 9], ['ajustes', RODA, 9], ['ajuda', DUV, 6]].forEach(([k, f, w], i) => { const X = x + i * (l + 4), ap = zona(k, X, y - 1, l, 25, t(k), () => { veio = 'titulo'; if (k === 'codice') cod = { aba: 0, i: 0 }; ir(k); }), Y = laje(X, y, l, 21, ap); forma(f, X + ((l - w) >> 1), Y + 6, { a: 8, b: 5 }); });
    },
    preparo(dt) {
      parede(1); cabeca(t('preparo')); const cx = M.X0 + (M.CW >> 1), L = Math.min(M.CW - 24, 170), x = cx - (L >> 1), a = achados.arsenal; prep.i = (prep.i + a.length) % a.length; const arma = a[prep.i]; cinzas(dt);
      const yq = 32, hq = Math.min(134, M.H - 172); M.escurece(x, yq, L, hq, 0.45); M.blit(A['a-' + arma], cx - A['a-' + arma].w / 2, yq + hq - Math.min(hq - 16, A['a-' + arma].h), { h: Math.min(hq - 16, A['a-' + arma].h) }); M.texto(t('armaIni'), cx, yq + 2, 6, { al: 'c', sombra: 0 });
      if (a.length > 1) { icone('ae', '<', x, yq + (hq >> 1) - 11, 24, () => prep.i--, setaE); icone('ad', '>', x + L - 24, yq + (hq >> 1) - 11, 24, () => prep.i++, setaD); } let y = yq + hq + 3; M.texto(t('a-' + arma), cx, y, 17, { al: 'c', sombra: 0 }); y = M.paragrafo(t('d-' + arma), cx - L / 2, y + 13, L, 8, { al: 'c', sombra: 0 }) + 7;
      if (rec.jur > 0) { prep.j = lim(prep.j, 0, rec.jur); M.texto(prep.j ? t('juramento', { n: prep.j }) : t('semJur'), cx, y, prep.j ? 18 : 8, { al: 'c', sombra: 0 }); if (prep.j) M.paragrafo(t('j' + prep.j), x + 26, y + 12, L - 52, 8, { al: 'c', sombra: 0 }); if (prep.j > 0) icone('je', '-', x, y, 24, () => prep.j--, setaE); if (prep.j < rec.jur) icone('jd', '+', x + L - 24, y, 24, () => prep.j++, setaD); }
      botao('voltar', t('voltar'), x, M.H - 33, 52, 26, () => ir('titulo')); botao('descer', t('descer'), x + 56, M.H - 33, L - 56, 26, () => comecar({ semente: (Math.random() * 1e9) | 0, arma, juramento: prep.j }), true);
    },
    jogo(dt) {
      if (congela > 0) { congela -= dt; dt = 0; } let k = 1; if (lento) { if (lento.est !== 'arma' || J.escudo.on || J.fase !== 'joga') { if (J.escudo.on) dica(t('dicaEscudo2'), 2.6); else dicaAtual = null; lento = false; } else { k = lento.t < 0.26 ? 0.03 : 0.35; dicaAtual = { s: t('dicaEscudo'), t: 1, forte: true }; } }
      const sim = dt * k; if (J.fase === 'joga' && sim > 0) { const e = entrada(dt), n = sim > 0.02 ? 2 : 1; for (let i = 0; i < n && J.fase === 'joga'; i++) { const ev = R.passo(J, sim / n, { toque: e.toque, giro: e.giro / n }); eventos([...ev]); } if (!dicas.anda && J.pos > 2.2) { dicas.anda = 1; grava(); } if (!J.espera && dicaAtual && dicaAtual.t > 50) dicaAtual.t = 1.6; }
      const cai = (v, q) => Math.max(0, v - dt * q); recuo = recuo > 0.01 ? recuo * Math.exp(-dt * 11) : 0; chute = chute > 0.1 ? chute * Math.exp(-dt * 13) : 0; treme = cai(treme, 2.6); brilho = cai(brilho, 7); feixe = cai(feixe, 1); critT = cai(critT, 1); if (queda && queda < 1) queda = Math.min(1, queda + dt * 1.5);
      const hor = mundo(sim, dt > 0); maos(dt, hor); hud(hor, dt); luzesTela(dt);
      const acord = J.inimigos.some((e) => e.est !== 'dorme' && e.dist < 8); tensao = J.inimigos.some((e) => e.d.chefe && e.est !== 'dorme') ? 2 : acord ? 1 : 0; Som.musica(TEMA(J.andar), tensao, J.fase === 'joga');
      if (J.fase === 'joga' && !J.espera) { const s = Math.ceil(J.tempo); if (s !== tiqueS && s < 11 && s > 0) { Som.tique(s & 1); vib(5, 70); } tiqueS = s; if (J.vida === 1 && (coracaoT -= dt) < 0) { coracaoT = 1; Som.coracao(); } }
      if (saiu > 0) { saiu -= dt; const q = 1 - saiu / 0.75, c = J.porta?.tipo === 'aurora' ? 9 : 0; veu(q, c); if (saiu <= 0) { if (J.fase === 'venceu') acabar(true); else { ir('escolha'); Som.reliquia(); } } }
      if (J.fase === 'morto' && queda >= 1) { queda += dt * 0.7; veu((queda - 1) * 1.2, 0); if (queda > 1.9) acabar(false); }
    },
    escolha(dt) {
      parede(TEMA(J.andar) + 1); const x0 = M.X0, cw = M.CW, cx = x0 + (cw >> 1), H = M.H, p = J.porta; cinzas(dt); const s = p.tipo === 'arma' ? t(p.arma === J.arma && J.armaAntes === p.arma ? 'portaMesma' : 'portaArma', { n: t('a-' + p.arma) }) : p.tipo === 'cura' ? t('portaCura') : t('portaRisco', { n: t('m-' + p.maldicao) });
      M.texto(s, cx, 8, CORP[p.tipo][3], { al: 'c', sombra: 0, contorno: true }); let y = 22; if (p.tipo === 'arma' && H > 300) y = M.paragrafo(t('d-' + p.arma), x0 + 12, 21, cw - 24, 7, { al: 'c', sombra: 0 }) + 3; M.texto(J.escolhas > 1 ? t('escolha2') : t('escolha'), cx, y + 2, 8, { al: 'c', sombra: 0, f: M.largura(J.escolhas > 1 ? t('escolha2') : t('escolha'), 'sub') < cw - 8 ? 'sub' : 'corpo' });
      y += 27; const vao = 6, h = Math.min(80, ((H - y - 14) / 3 | 0) - vao); if (H - y - (h + vao) * 3 > 30) y += (H - y - (h + vao) * 3) * 0.3 | 0;
      J.ofertas.forEach((r, i) => { const k = lim((tTela - i * 0.09) * 5, 0, 1), dx = Math.round((1 - k) * (1 - k) * cw), X = x0 + 8 + dx, Y0 = y + i * (h + vao), w = cw - 16, ap = zona('r-' + r, x0 + 8, Y0, w, h, t('r-' + r) + '. ' + t('e-' + r), () => { if (tTela < 0.25) return; viu('r', r); R.pegar(J, r); Som.reliquia(); vib(24, 150); clarao([255, 229, 138], 0.4, 0.35); if (J.fase === 'desce') { R.iniciarAndar(J); entrarAndar(); } else tTela = 0; }), Y = laje(X, Y0, w, h, ap); M.ret(X + 5, Y + ((h - 40) >> 1), 40, 40, 1); M.ret(X + 5, Y + ((h - 40) >> 1), 40, 1, 0); M.blit(A['r-' + r], X + 25 - (A['r-' + r].w >> 1), Y + (h >> 1) - (A['r-' + r].h >> 1)); const L = M.quebra(t('e-' + r), w - 54), alt = 13 + L.length * 11, ty = Y + ((h - alt) >> 1) - 2; M.texto(t('r-' + r), X + 50, ty, 17, { sombra: 0 }); L.forEach((l, j) => M.texto(l, X + 50, ty + 13 + j * 11, 8, { sombra: 1 })); });
      luzesTela(dt);
    },
    fim(dt) {
      const v = fim.venceu, x0 = M.X0, cw = M.CW, cx = x0 + (cw >> 1), H = M.H; if (v) pintura('vitoria', 0.4); else { const im = A.derrota, y0 = Math.max(0, Math.round(236 - H * 0.2)); M.blit(im, x0, 0, { x0: (im.w - cw) >> 1, y0, w: cw, h: Math.min(H, im.h - y0) }); } M.escurece(x0, 0, cw, 66, (x, y) => 0.35 + y / 66 * 0.65); M.escurece(x0, H - 196, cw, 196, (x, y) => 1 - Math.min(1, (y - H + 196) / 60) * (v ? 0.76 : 0.7 + Math.min(0.3, (y - H + 196) / 420))); if (!v) { for (let i = 0; i < 26; i++) M.ret(cx + Math.sin(i * 7.3) * 2, (relogio * 90 + i * 17) % (H * 0.52), 1, 2, i & 1 ? 16 : 15); } else cinzas(dt, [17, 9, 16]);
      M.texto(t(v ? 'fimVence' : 'fimMorto'), cx, 14, 8, { f: 'sub', al: 'c', sombra: 0, contorno: true, grad: v ? [9, 9, 17, 16] : [9, 8, 7, 7] });
      let y = H - 142; const pts = Math.round(J.pontos * lim(tTela / 0.9, 0, 1)); M.texto(numero(pts), cx, y - 34, 8, { f: 'titulo', al: 'c', sombra: 0, contorno: true, grad: [17, 17, 16, 16, 15, 14] }); if (fim.novo && tTela > 0.9 && ((relogio * 5 | 0) % 4)) M.texto(t('novoRecorde'), cx, y - 44, 17, { al: 'c', sombra: 0, contorno: true });
      const L = Math.min(cw - 24, 160), x = cx - L / 2, tp = J.total, linhas = [['stAndar', `${J.andar}`], ['stMortes', tp.mortes], ['stAparos', tp.aparos], ['stCravados', tp.cravados], ['stTempo', `${tp.tempo / 60 | 0}:${String((tp.tempo | 0) % 60).padStart(2, '0')}`]]; y += 9; if (fim.jur) { M.texto(t('novoJur', { n: fim.jur }), cx, y - 3, 18, { al: 'c', sombra: 0, contorno: true }); y += 11; linhas.splice(2, 1); }
      for (const [k, q] of linhas) { M.texto(t(k), x, y, 7, { sombra: 0 }); M.texto(q, x + L, y, 9, { al: 'd', sombra: 0 }); y += 12; }
      botao('denovo', t('deNovo'), x, H - 62, L, 28, () => { if (tTela > 0.5) { if (J.diaria) diaria(); else comecar({ semente: (Math.random() * 1e9) | 0, arma: achados.arsenal[prep.i] || 'besta', juramento: Math.min(prep.j, rec.jur) }); } }, true); botao('inicio', t('inicio'), x, H - 28, L, 22, () => ir('titulo')); luzesTela(dt);
    },
    pausa() {
      if (J) { mundo(0, false); M.escurece(M.X0, 0, M.CW, M.H, 0.3); } const cx = M.X0 + (M.CW >> 1), L = Math.min(M.CW - 24, 160), x = cx - (L >> 1); cabeca(t('pausa')); M.texto(t('andar', { n: J.andar }) + ', ' + t('a-' + J.arma) + (J.nivel > 1 ? ' +' + (J.nivel - 1) : ''), cx, 32, 7, { al: 'c', sombra: 0 });
      const n = J.reliquias.length, col = 5; J.reliquias.forEach((r, i) => { const X = cx - 85 + (i % col) * 34, Y = 48 + (i / col | 0) * 34; zona('p' + r, X, Y, 34, 34, t('r-' + r), () => { cod.p = r; }); if (cod.p === r) M.ret(X, Y, 34, 34, 4); M.blit(A['r-' + r], X, Y); }); let y = 52 + Math.ceil(n / col) * 34; if (cod.p && J.reliquias.includes(cod.p)) { M.texto(t('r-' + cod.p), cx, y, 17, { al: 'c', sombra: 0 }); M.paragrafo(t('e-' + cod.p), x - 4, y + 13, L + 8, 8, { al: 'c', sombra: 0 }); }
      botao('seguir', t('seguir'), x, M.H - 88, L, 28, () => { dedo.on = false; ir('jogo'); }, true); botao('ajustes', t('ajustes'), x, M.H - 54, L, 22, () => { veio = 'pausa'; ir('ajustes'); }); botao('desistir', t(cod.des ? 'desistir' : 'inicio'), x, M.H - 28, L, 22, () => { ir('titulo'); });
    },
    ajustes() {
      parede(1); cabeca(t('ajustes')); const L = Math.min(M.CW - 20, 180), x = M.X0 + ((M.CW - L) >> 1); let y = 44; const linha = (id, rot, val, f) => { const ap = zona(id, x, y, L, 28, rot + ': ' + val, f), Y = laje(x, y, L, 28, ap); M.texto(rot, x + 9, Y + 8, 8, { sombra: 1 }); M.texto(val, x + L - 9, Y + 8, 17, { al: 'd', sombra: 1 }); y += 34; };
      linha('som', t('somL'), t(Comum.mudo ? 'nao' : 'sim'), () => Comum.mutar(!Comum.mudo)); linha('vibra', t('vibraL'), t(P.vibra ? 'sim' : 'nao'), () => { P.vibra = !P.vibra; vib(30, 180); grava(); }); linha('balanco', t('balancoL'), t(P.balanco ? 'sim' : 'nao'), () => { P.balanco = !P.balanco; grava(); }); linha('giro', t('giroL'), String(P.giro), () => { P.giro = P.giro % 5 + 1; grava(); }); linha('lingua', t('linguaL'), t('lingua'), () => Comum.trocarIdioma(Comum.idioma === 'pt' ? 'en' : 'pt', 'nsc.idioma'));
      botao('voltar', t('voltar'), x, M.H - 33, L, 26, () => ir(veio));
    },
    ajuda() {
      parede(1, 0.36); cabeca(t('ajuda')); const x = M.X0 + 10, w = M.CW - 20; const L = [1, 2, 3, 4, 5].map((i) => M.quebra(t('aj' + i), w - 12)), tot = L.reduce((n, l) => n + l.length * 11, 0), v = Math.max(3, Math.min(12, (M.H - 74 - tot) / 5 | 0)); let y = 34; L.forEach((l, i) => { M.ret(x, y + 5, 5, 5, [16, 9, 24, 15, 19][i]); M.ret(x, y + 9, 5, 1, 0); l.forEach((s, j) => M.texto(s, x + 12, y + j * 11, 8, { sombra: 0 })); y += l.length * 11 + v; }); botao('voltar', t('voltar'), M.X0 + 10, M.H - 31, M.CW - 20, 26, () => ir(veio));
    },
    codice() {
      parede(3, 0.4); const x0 = M.X0, cw = M.CW, cx = x0 + (cw >> 1), H = M.H, l = (cw - 16) / 3 | 0; cabeca(t('codice')); [0, 1, 2].forEach((i) => { const X = x0 + 6 + i * (l + 2), at = cod.aba === i, ap = zona('aba' + i, X, 32, l, 24, t('aba' + (i + 1)), () => { cod = { aba: i, i: 0 }; }), Y = laje(X, 32, l, 22, ap || at, at); M.texto(t('aba' + (i + 1)), X + l / 2, Y + 5, at ? 20 : 7, { al: 'c' }); });
      if (cod.aba === 0) { const c = Math.min(6, cw / 34 | 0), gx = cx - c * 17, y = 60; R.RELIQUIAS.forEach((r, i) => { const X = gx + (i % c) * 34, Y = y + (i / c | 0) * 34, tem = achados.r.includes(r); zona('c' + i, X, Y, 34, 34, tem ? t('r-' + r) : t('naoAchou'), () => { cod.i = i; }); if (cod.i === i) { M.ret(X, Y, 34, 34, 5); M.ret(X + 1, Y + 1, 32, 32, 2); } M.blit(A['r-' + r], X, Y, tem ? {} : { sil: 1 }); }); const r = R.RELIQUIAS[cod.i], tem = achados.r.includes(r), yy = y + Math.ceil(18 / c) * 34 + 3; M.texto(tem ? t('r-' + r) : t('naoAchou'), cx, yy, tem ? 17 : 6, { al: 'c', sombra: 0 }); if (tem) M.paragrafo(t('e-' + r), x0 + 10, yy + 12, cw - 20, 8, { al: 'c', sombra: 0, linha: 11 }); }
      else { const lista = cod.aba === 1 ? Object.keys(R.ARMAS) : Object.keys(R.INIMIGOS), n = lista.length; cod.i = (cod.i + n) % n; const k = lista[cod.i], tem = achados[cod.aba === 1 ? 'a' : 'i'].includes(k), im = A[(cod.aba === 1 ? 'a-' : '') + k], yb = Math.min(H - 92, 62 + 130); M.blit(im, cx - im.w / 2, yb - im.h, tem ? {} : { sil: 1 }); M.ret(cx - 40, yb, 80, 1, 0); icone('ce', '<', x0 + 6, yb - 62, 26, () => cod.i--, setaE); icone('cd', '>', x0 + cw - 32, yb - 62, 26, () => cod.i++, setaD); M.texto(tem ? t((cod.aba === 1 ? 'a-' : 'i-') + k) : t(cod.aba === 1 ? 'naoAchou' : 'naoViu'), cx, yb + 6, tem ? 17 : 6, { al: 'c', sombra: 0 }); if (tem) M.paragrafo(t((cod.aba === 1 ? 'd-' : 'x-') + k), x0 + 10, yb + 20, cw - 20, 8, { al: 'c', sombra: 0 }); }
      botao('voltar', t('voltar'), x0 + 10, H - 31, cw - 20, 26, () => ir('titulo'));
    },
  };
  let cod = { aba: 0, i: 0 }; const prep = { i: 0, j: rec.jur };
  function diaria() { const h = Comum.hoje(); comecar({ semente: h, diaria: true, arma: Object.keys(R.ARMAS)[R.sorte(h)() * 6 | 0] }); }
  function veu(q, c) { const x0 = M.X0, x1 = x0 + M.CW, b = M.buf, W = M.W; for (let y = 0; y < M.H; y++) for (let x = x0; x < x1; x++) if (M.BAYER[(y & 3) * 4 + (x & 3)] < q * 1.05) b[y * W + x] = c; }
  function luzesTela(dt) { if (fl) { fl.t -= dt; if (fl.t <= 0) fl = null; } if (fl) M.tinta(fl.rgb, fl.k * fl.t / fl.d); else if (tela === 'jogo' && J.tempo <= 0 && J.fase === 'joga') M.tinta([71, 19, 60], 0.16 + Math.sin(relogio * 5) * 0.08); else M.tinta(); }

  // ------------------------------------------------------------------ loop
  let antes = 0, rodando = false, pedido = 0;
  function quadroNovo(agora) { if (!rodando) return; pedido = requestAnimationFrame(quadroNovo); const dt = Math.min(0.05, (agora - antes) / 1000 || 0.016); antes = agora; relogio += dt; tTela += dt; quadro++; if (tela !== 'jogo' && tela !== 'escolha' && tela !== 'fim') { M.tinta(); Som.musica(0, 0, tela === 'titulo'); } if (M.X0 > 0) M.ret(M.X0, 0, M.CW, M.H, 0); T[tela](dt); lados(); varrer(); M.mostrar(); }
  const ligar = () => { if (!rodando) { rodando = true; antes = performance.now(); pedido = requestAnimationFrame(quadroNovo); } };
  window.pausar = () => { rodando = false; cancelAnimationFrame(pedido); dedo.on = false; if (tela === 'jogo' && J.fase === 'joga' && !J.espera) { veio = 'jogo'; ir('pausa'); } }; window.retomar = ligar;
  window.voltar = () => { if (tela === 'titulo') return false; if (tela === 'jogo') { if (J.fase === 'joga') { veio = 'jogo'; ir('pausa'); } } else if (tela === 'pausa') { dedo.on = false; ir('jogo'); } else if (tela === 'ajustes' || tela === 'ajuda') ir(veio); else if (tela !== 'escolha') ir('titulo'); return true; };
  const medir = () => { M.medir(canvas); lateral = null; faiscas.length = 0; }; addEventListener('resize', medir);
  Comum.usarTextos(TEXTOS, 'nsc.idioma'); medir(); try { window.Casca?.cor?.('#07060b'); window.Casca?.telaAcesa?.(true); } catch { /* old shell */ }
  ligar(); window.Jogo = { get J() { return J; }, get tela() { return tela; }, set piloto(f) { piloto = f; }, comecar, acabar, rec, achados, dicas, ir, prep };
})();
