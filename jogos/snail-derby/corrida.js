// Draws and paces one race that is already decided by the traps: camera, short slow motion, sounds, commentator and the replays.
// Snails are puppets (boneco.js); the rules live in regras.js. The player only watches (and may tap to clap).
const Pista = (() => {
  'use strict';
  const R = Regras, C = Comum, A = Amostras, COR = ['#e8483f', '#2f7fd6', '#f6c21c', '#8a57d1', '#3fa556', '#f0802c'], FAS = ['#4f9e3a', '#d8416b', '#9b3fa8'], RETRATOS = ['fa-couve', 'fa-rabanete', 'fa-beterraba'], cv = document.getElementById('pista'), el = (i) => document.getElementById(i);
  const FUNDO_H = { horta: 541, praia: 455, chuva: 445, noite: 510 }, lim = (x, a, b) => Math.max(a, Math.min(b, x)), sorte = (a, b) => a + Math.random() * (b - a), IMG = { alface: 'folha' };
  const img = {}; let g, W = 0, H = 0, m = {}, c = null, op = null, B = [], ativo = false, raf = 0, ult = 0, acc = 0, cam = 0, zoom = 1, zx = 0, zy = 0, part = [], lum = 0, etq = [], tremor = 0, aoFim, fim = 0, veloz = false, seus = null, contagem = 0, ev = 0, ordemY = [], jaVenceu = false, relampago = 0, lento = 1, lacos = {}, gosma = null, tJogo = 0, foco = null, lentos = 0, folga = 0, ondas = [], rep = null, quemE = [], palma = 0, desvio = [];
  const nomeQ = (q) => C.t((q.base ? 'b' : 'n') + q.k), nome = (i) => (c.s[i] ? nomeQ(c.s[i]) : ''), idB = (s) => (s.base ? 'base' + s.k : R.CARACOIS[s.k]);
  async function carregar() {
    const n = ['folha', ...RETRATOS, ...R.CARACOIS.map((x) => 'rosto-' + x), ...R.ARMADILHAS.filter((x) => !IMG[x]), ...R.PISTAS.flatMap((p) => ['fundo-' + p, 'raia-' + p])];
    await Promise.all([Boneco.carregar(), ...n.map(async (k) => { img[k] = await C.imagem('img/' + k + '.webp'); })]); trilha();
  }
  // slime: one long glossy tile, wet edges and glints, made once
  function trilha() {
    gosma = document.createElement('canvas'); gosma.width = 512; gosma.height = 48; const q = gosma.getContext('2d'), r = C.sorte(5); const borda = (y, a, f) => { for (let x = 0; x <= 512; x += 8) q.lineTo(f ? 512 - x : x, y + a * (Math.sin((f ? 512 - x : x) * 0.0368) + 0.6 * Math.sin((f ? 512 - x : x) * 0.0859 + y))); };
    q.fillStyle = 'rgba(226,255,240,.30)'; q.beginPath(); borda(12, 3, 0); borda(37, 3, 1); q.fill(); q.fillStyle = 'rgba(255,255,255,.22)'; q.beginPath(); borda(15, 2, 0); borda(21, 2, 1); q.fill();
    q.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 26; k++) { const x = r() * 500, y = 14 + r() * 20; q.beginPath(); q.ellipse(x, y, 2 + r() * 9, 1 + r() * 1.5, 0, 0, 7); q.fill(); }
  }
  function medir(w, h) {
    W = w; H = h; const b = h <= 500, n = c ? c.n : 6, ac = seus && !b ? 60 : 0, hn = b ? 66 : lim(h * 0.115, 70, 104), livre = h - hn - ac - 14, lh = Math.min((livre - h * (b ? 0.2 : 0.2)) / n, b ? 200 : 150), hb = livre - lh * n;
    const U = Math.min(lh * (n < 4 ? 1.35 : 1.6), w * (n < 4 ? 0.4 : 0.31), 330), K = Math.max(U * 0.56, Math.min(U * 1.1, w / 9)); m = { hn, hb, lh, U, K, baixo: b, n, ac, base: h - hn - ac };
    const st = document.documentElement.style; st.setProperty('--hn', hn + 'px'); st.setProperty('--hac', ac + 'px'); if (g && c && !ativo) desenhar(0);
  }
  // ---- sounds: all recorded samples (sons/lista.json)
  const pan = (i) => (c ? lim((X(c.s[i].p) / W) * 1.6 - 0.8, -0.8, 0.8) : 0), som = (n, o) => { if (!veloz) A.tocar(n, o); };
  const S = { festa() { A.tocar('palmas', { v: 0.22, var: 0.02, em: 0.5, corte: 3000 }); A.tocar('vitoria', { v: 0.8 }); }, aplauso: (v = 0.4) => A.tocar('palmas', { v: v * 0.4, corte: 3000 }) };
  function ambiente(liga) { for (const k of ['clima', 'musica']) lacos[k]?.parar(0.6); lacos = {}; if (!liga) return; if (!Pista.semMusica) lacos.musica = A.laco('corrida', { v: rep ? 0.14 : 0.2 }); const p = c.pista; lacos.clima = A.laco('clima-' + p, { v: 0.35 }); }
  // ---- commentator: one line at a time, exciting lines cut in, no repeats until the pool is empty
  const PESO = { vence: 9, venceFoto: 9, largada: 4, combo: 7, vizinho: 2, trovao: 5, apagao: 5, onda: 5, ultimo: 7, reta: 3, lider: 2, medo: 5, desviou: 6, cheirou: 3, fotos: 5, embala: 2, distrai: 2 };
  const poco = {}; let fala = { peso: 0, t: 9 }, espera = null;
  function frase(tipo, a, b) { const v = NARRA[C.idioma][tipo], k = C.idioma + tipo; if (!v) return ''; if (!poco[k]?.length) poco[k] = C.embaralhar(v.map((_, i) => i)); return v[poco[k].pop()].replace(/\{a\}/g, nome(a)).replace(/\{b\}/g, nome(b)); }
  function mostrarFala(x, html) { el('fala')[html ? 'innerHTML' : 'textContent'] = x; const n = el('narra'); n.classList.remove('fala'); void n.offsetWidth; n.classList.add('fala'); }
  function dizer(e) { const x = frase(e.tipo, e.a, e.b); if (!x) return; fala = { peso: e.peso, t: 0, min: 1.3 + x.length * 0.018 }; mostrarFala(x); if (e.a != null) etq = [{ i: e.a, t: 0 }]; }
  function narrar(dt) { if (rep) return; fala.t += dt; if (!espera) return; if ((espera.idade += dt) > 2.2 && espera.peso < 7) { espera = null; return; } if (fala.t > fala.min || (espera.peso > fala.peso && fala.t > 0.6)) { dizer(espera); espera = null; } }
  const querDizer = (tipo, a, b, peso) => { if (!espera || peso >= espera.peso) espera = { tipo, a, b, peso, idade: 0 }; };
  // ---- events from the rules: sound + something thrown around, both at the same instant
  const REAGE = new Set(['casca-atleta', 'casca-soneca', 'casca-foguete', 'casca-madame', 'ventilador-foguete', 'ventilador-nervoso', 'ventilador-madame', 'travesseiro-soneca', 'travesseiro-nervoso', 'alface-madame']);
  function evento(e) {
    const i = e.a, s = i != null ? c.s[i] : null, o = { pan: i != null ? pan(i) : 0 }, sx = s ? s.p * m.K : 0, y = s ? raiaY(s.y) : 0, t = e.tipo; let peso = PESO[t] || 2, chave = t;
    if (t === 'pisou') {
      const q = c.obj[e.b], k = q.tipo; peso = 5 + (seus && (q.dono === -1 || i === seus.primeiro) ? 1 : 0); chave = q.tipo === 'ventilador' && q.dir > 0 && s.id !== 'foguete' ? 'empurra' : REAGE.has(k + '-' + s.id) ? k + '-' + s.id : k; if (!rep) quemE.push([q.k, i]);
      if (k === 'casca') { som('fiu', { v: 0.7, ...o }); B[i].chute(1.2); for (let n = 0; n < 8; n++) solta({ x: sx, y: y - 4, vx: sorte(-60, 120), vy: sorte(-160, -60), g: 700, cor: '#ffe07a', r: sorte(3, 6), d: 1.6, f: 'grao', chao: y }); }
      else if (k === 'ventilador') { som(s.id === 'foguete' ? 'foguete' : 'vento', { v: 0.8, ...o }); B[i].chute(q.dir > 0 ? -0.8 : 1); }
      else if (k === 'travesseiro') { som('cai', { v: 0.4, ...o }); for (let n = 0; n < 12; n++) solta({ x: sx + sorte(-30, 30), y: y - sorte(5, 25), vx: sorte(-60, 60), vy: sorte(-120, -40), g: 60, cor: '#fff', r: 7, d: 2.2, f: 'folha', chao: y, vr: 3 }); }
      else if (k === 'atalho') som('tunel', { v: 0.8, ...o });
      C.vibrar(25, 120); if (seus) painel();
    }
    else if (t === 'combo') { som('combo', { v: 0.75, em: 0.12 }); ondas.push({ i, t: 0 }); }
    else if (t === 'pousou') { som('cai', { v: 0.75, ...o }); tremor = Math.max(tremor, 0.6); B[i].chute(1.4); bafo(i, 6); }
    else if (t === 'vizinho') B[i].chute(0.7);
    else if (t === 'desviou') { som('boing', { v: 0.35, tom: 1.25, ...o }); }
    else if (t === 'saiu') { som('rolha', { v: 0.7, ...o }); B[i].chute(1); s.pulo = 1; terra(s, y, 12); }
    else if (t === 'medo') { som('susto', { v: 0.6, ...o }); B[i].chute(1.3); }
    else if (t === 'cheirou') som('susto', { v: 0.3, tom: 0.85, ...o });
    else if (t === 'fotos') som('foto', { v: 0.5, ...o });
    else if (t === 'onda') som('onda', { v: 0.8, ...o });
    else if (t === 'trovao') { som('trovao', { v: 0.8 }); relampago = 1; tremor = 1; }
    else if (t === 'apagao') som('foto', { v: 0.4, tom: 0.7 });
    else if (t === 'embala') som('susto', { v: 0.2, tom: 1.2, ...o });
    else if (t === 'vence' || t === 'venceFoto') { jaVenceu = true; if (rep) return; const bom = !seus || i === seus.primeiro; if (bom) S.festa(); else S.aplauso(0.45); C.vibrar(bom ? 160 : 40, 200); confete(bom ? 100 : 36); el('pular').hidden = false; }
    if (!rep) querDizer(chave, i, t === 'pisou' ? null : e.b, peso);
  }
  const terra = (s, y, n) => { for (let k = 0; k < n; k++) solta({ x: s.p * m.K - m.U * 0.4 + sorte(-12, 12), y: y - 3, vx: sorte(-90, 90), vy: sorte(-210, -80), g: 620, cor: poeira(), r: sorte(3, 7), d: 1.3, f: 'grao', chao: y + sorte(-2, 4) }); };
  const poeira = () => ({ horta: ['#a5603c', '#8e4e30', '#c07a52'], praia: ['#ecd29a', '#d9b978', '#f6e3b8'], chuva: ['#6b7f8d', '#50636f', '#8fa4b0'], noite: ['#5a5f8c', '#474b75', '#8186b4'] }[c.pista][Math.random() * 3 | 0]);
  const bafo = (i, n) => { for (let k = 0; k < n; k++) solta({ x: (c.s[i].p - 0.9) * m.K + sorte(-8, 8), y: raiaY(c.s[i].y) - sorte(3, 10), vx: sorte(-55, -15), vy: sorte(-34, -8), cor: '#f4ead9', r: sorte(4, 8) * (m.U / 110), d: sorte(0.5, 0.9), f: 'algodao', sem: Math.random() * 6 }); };
  // ---- particles: gravity, drag, one or two bounces, then they lie on the track
  const solta = (o) => { if (part.length < 320 && !veloz) part.push({ vx: 0, vy: 0, g: 0, t: 0, d: 0.7, r: 5, rot: Math.random() * 6, vr: 0, ...o }); };
  const confete = (n) => { for (let k = 0; k < n; k++) solta({ x: Math.random() * W, y: -20 - Math.random() * H * 0.6, vx: sorte(-30, 30), vy: sorte(60, 160), g: 90, d: 5, r: sorte(4, 7), cor: COR[k % 6], f: 'papel', vr: sorte(-5, 5), tela: 1 }); };
  function moveParticulas(dt) {
    for (let k = part.length - 1; k >= 0; k--) { const q = part[k]; q.t += dt; if (q.t > q.d) { part.splice(k, 1); continue; } if (q.solo) continue; q.vy += q.g * dt; if (q.f === 'folha' || q.f === 'papel') { q.vy *= 1 - 1.6 * dt; q.x += Math.sin(q.t * 5 + q.rot) * 26 * dt; } if (q.f === 'algodao') { q.vx *= 1 - 2.2 * dt; q.vy *= 1 - 1.5 * dt; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; if (q.chao != null && q.y > q.chao) { q.y = q.chao; if (q.f === 'gota') { q.solo = 1; q.t = Math.max(q.t, q.d - 0.35); } else if (q.vy > 45) { q.vy *= -0.36; q.vx *= 0.55; q.vr *= 0.5; } else { q.solo = 1; } } }
  }
  function estrela(x, y, r, rot, n = 5) { g.beginPath(); for (let k = 0; k < n * 2; k++) { const a = rot + k * Math.PI / n, q = k % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }
  function pinta(q, x) {
    const a = Math.min(1, (1 - q.t / q.d) * 3); g.globalAlpha = a; g.fillStyle = q.cor;
    if (q.f === 'z') { g.font = `400 ${q.r + q.t * 8}px Titulo`; g.fillText('z', x + Math.sin(q.t * 4) * 5, q.y); } else if (q.f === 'estrela') estrela(x, q.y, q.r * Math.sin(Math.PI * Math.min(1, q.t / q.d)), q.rot, 4);
    else if (q.f === 'papel') { g.save(); g.translate(x, q.y); g.rotate(q.rot); g.scale(1, q.solo ? 0.5 : Math.cos(q.t * 9)); g.fillRect(-q.r, -q.r * 0.6, q.r * 2, q.r * 1.2); g.restore(); }
    else if (q.f === 'folha') { g.save(); g.translate(x, q.y); g.rotate(q.rot + Math.sin(q.t * 5)); g.scale(1, q.solo ? 0.45 : 0.6 + 0.4 * Math.cos(q.t * 6)); g.beginPath(); g.moveTo(-q.r, 0); g.quadraticCurveTo(0, -q.r, q.r, 0); g.quadraticCurveTo(0, q.r, -q.r, 0); g.fill(); g.restore(); }
    else if (q.f === 'gota') { if (q.solo) { g.globalAlpha = a * 0.6; g.beginPath(); g.ellipse(x, q.y, q.r * 2.2, q.r * 0.7, 0, 0, 7); g.fill(); } else { g.save(); g.translate(x, q.y); g.rotate(Math.atan2(q.vy, q.vx)); g.beginPath(); g.ellipse(0, 0, q.r * (1 + Math.min(1.6, Math.hypot(q.vx, q.vy) / 220)), q.r * 0.75, 0, 0, 7); g.fill(); g.restore(); } }
    else if (q.f === 'algodao') { const r = q.r * (0.7 + 0.9 * Math.min(1, q.t * 3)), t12 = Math.floor(q.t * 12); g.fillStyle = 'rgba(90,70,60,.22)'; for (let k = 0; k < 4; k++) { const b = q.sem + k * 1.6 + t12 * 0.35; g.beginPath(); g.arc(x + Math.cos(b) * r * 0.6, q.y + Math.sin(b) * r * 0.42 + 2, r * 0.72, 0, 7); g.fill(); } g.fillStyle = q.cor; for (let k = 0; k < 4; k++) { const b = q.sem + k * 1.6 + t12 * 0.35; g.beginPath(); g.arc(x + Math.cos(b) * r * 0.6, q.y + Math.sin(b) * r * 0.42, r * 0.7, 0, 7); g.fill(); } }
    else { g.beginPath(); g.ellipse(x, q.y, q.r, q.r * (q.solo ? 0.72 : 0.95), 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x - q.r * 0.3, q.y - q.r * 0.35, q.r * 0.35, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  const raiaY = (r) => m.hb + (r + 1) * m.lh - m.lh * 0.12, X = (p) => p * m.K - cam, pos = (s) => (s.ant == null ? s.p : s.ant + (s.p - s.ant) * lim(acc / R.DT, 0, 1)), posY = (s) => (s.antY == null ? s.y : s.antY + (s.y - s.antY) * lim(acc / R.DT, 0, 1));
  // ---- one snail: the puppet does the body; here only what moves it as a whole
  const PARADO = new Set(['tonto', 'cochila', 'pose', 'giro', 'flexao', 'dorme', 'lanche', 'fotos', 'casco', 'esmagado', 'susto']);
  function rastro(s, x) { // slime stays on the track behind the tail, also in the lanes it left
    const alt = m.lh * 0.2, tw = 512 * alt / 40; s.trilho.forEach((q, k) => { const pr = s.trilho[k + 1], a = Math.max(-20, X(q.de) - (k ? m.U * 0.3 : 0)), b = pr ? X(pr.de) - m.U * 1.1 : x - m.U * 0.5; if (b <= a || a > W) return; const y = raiaY(q.raia); g.save(); g.beginPath(); g.rect(a, y - alt, b - a, alt * 2); g.clip(); g.globalAlpha = 0.85; for (let n = Math.floor((a + cam) / tw); n * tw - cam < b; n++) g.drawImage(gosma, n * tw - cam, y - alt * 0.72, tw + 0.5, alt * 1.2); g.restore(); });
  }
  function caracol(s, dt) {
    const est = s.est, e = est ? est.h : '', b = B[s.i], U = m.U, h = U * b.f.alto / 420, y = raiaY(posY(s) + (desvio[s.i] || 0)), p = pos(s), x = X(p), t = tJogo + s.i * 1.7, topo = y - h, solo2 = (o) => solta({ x: x - U * 0.5 + cam, y, ...o }), chance = (q) => dt > 0 && Math.random() < q * dt; let rot = 0, up = 0, sx = 1, sy = 1, meio = false, some = false, humor = e;
    if (s.chegou) humor = s.i === c.ordem[0] ? 'festa' : fim > 0 && s.i === c.ordem[c.n - 1] ? 'triste' : '';
    if (e === 'giro') sx = Math.cos(t * 11); else if (e === 'vento' || (est?.nome === 'vento' && e === 'casco')) { rot = -0.09 + 0.04 * Math.sin(t * 19); if (e === 'casco') { rot = -est.t * 7; meio = true; } } else if (e === 'empurra') rot = 0.05 * Math.sin(t * 17);
    b.passo(dt, s.v, humor);
    if (dt > 0 && !veloz) { const f = Math.floor(b.fase); if (f !== s.pas && s.pas != null && s.v > 0.2 && e !== 'voa' && e !== 'tunel') { if (seus?.primeiro === s.i && !rep && f % 2 === 0) som('passo', { v: 0.3, pan: pan(s.i) }); if (s.v > 1.1) { solo2({ x: x - U * 0.9 + cam, y: y - 2, vx: sorte(-70, -20), vy: sorte(-90, -30), g: 600, cor: poeira(), r: sorte(1.5, 3.5), d: 1.1, f: 'grao', chao: y + sorte(-3, 4) }); if (s.v > 1.3) bafo(s.i, 1); } } s.pas = f; }
    if (e === 'dorme' || e === 'cochila' || e === 'sonambulo') { if (!veloz && dt) { s.ron = (s.ron ?? 0.35) - dt; if (s.ron < 0) { s.ron = 1.5; som('ronco', { v: 0.6, pan: pan(s.i) }); } } if (chance(1.9)) solo2({ x: x - U * 0.1 + cam, y: topo + h * 0.3, vx: 14, vy: -26, f: 'z', cor: '#fff', r: 17, d: 1.5 }); } else s.ron = 0.35;
    if (e === 'pose' || e === 'fotos') { if (chance(4)) solo2({ x: x - U * Math.random() * 0.8 + cam, y: topo + Math.random() * h, f: 'estrela', cor: '#fffbe0', r: 15, d: 0.3, vr: 3 }); }
    else if (e === 'foguete') { rot = -0.12; up = 5 + 3 * Math.sin(suave12(t) * 22); fogo(b, x, y, up, U, -1, rot); if (chance(20)) solo2({ x: x - U * 0.98 + cam, y: topo + h * 0.12, vx: -sorte(30, 90), vy: sorte(-15, 15), cor: '#efe7dc', r: sorte(5, 9), d: 0.9, f: 'algodao', sem: Math.random() * 6 }); }
    else if (e === 'panico' || e === 'susto') { up = Math.abs(Math.sin(t * 13)) * 5; if (chance(12)) solo2({ x: x - U * 0.15 + cam, y: topo + 5, vx: sorte(-90, -20), vy: sorte(-120, -40), g: 420, cor: '#7fd3ff', r: 3.5, d: 1, f: 'gota', chao: y }); }
    else if (e === 'lanche') { const f = Math.floor(est.t * 2.7); if (f !== s.mord && dt > 0) { s.mord = f; som('come', { v: 0.6, pan: pan(s.i) }); for (let k = 0; k < 5; k++) solo2({ x: x + U * 0.05 + cam, y: y - h * 0.15, vx: sorte(-60, 90), vy: sorte(-150, -60), g: 420, cor: k % 2 ? '#7ddb4c' : '#3f9a35', r: sorte(3, 6), d: 1.4, f: 'folha', vr: 6, chao: y + sorte(-2, 4) }); } }
    else if (e === 'onda') { up = 7 + 4 * Math.sin(t * 7); rot = -0.1; if (chance(20)) solo2({ x: x - U * 1.1 + cam, y: y - h * 0.4, vx: sorte(-60, 60), vy: sorte(-120, -30), g: 500, cor: '#eafaff', r: 3, d: 0.9, f: 'gota', chao: y }); }
    else if (e === 'voa') { const q = lim((est.t + acc) / est.dur, 0, 1); rot = -q * Math.PI * 2 * (q < 0.5 ? 1 : 1); up = Math.sin(q * Math.PI) * h * 1.25; meio = true; const am = 0.16 * Math.sin(q * Math.PI * 2); sx = 1 + am; sy = 1 - am; }
    else if (e === 'pulinho') { const q = est.t / est.dur; up = Math.sin(q * Math.PI) * h * 0.55; }
    else if (e === 'tunel') { some = true; if (chance(24)) solo2({ x: x - U * 0.4 + cam, vx: sorte(-50, 50), vy: sorte(-170, -70), g: 620, cor: poeira(), r: sorte(3, 7), d: 1.2, f: 'grao', chao: y + sorte(-2, 4) }); }
    else if (s.chegou && s.i === c.ordem[0]) { const q = (t * 1.7) % 1; up = q < 0.62 ? 4 * (q / 0.62) * (1 - q / 0.62) * h * 0.3 : 0; if (q < s.qf && dt > 0) { b.chute(-0.35); som('passo', { v: 0.3, tom: 1.2 }); } s.qf = q; }
    if (s.pulo > 0) { s.pulo -= dt * 2.2; up += Math.sin(Math.max(0, s.pulo) * Math.PI) * h * 0.7; if (s.pulo <= 0) { b.chute(0.8); som('cai', { v: 0.45 }); } }
    rastro(s, x); if (x < -U * 0.2 && !s.chegou) return true;
    if (some) { const w = 0.03 * Math.sin(suave12(t) * 20); g.fillStyle = '#6d4327'; g.beginPath(); g.ellipse(x - U * 0.4, y, U * 0.34, h * (0.2 + w), 0, Math.PI, 0); g.fill(); g.fillStyle = '#8b5a38'; g.beginPath(); g.ellipse(x - U * 0.44, y - 2, U * 0.24, h * 0.11, 0, Math.PI, 0); g.fill(); return false; }
    const k = 1 - Math.min(0.55, up / h * 0.5); for (const [w, a] of [[0.5, 0.16], [0.44, 0.24]]) { g.fillStyle = `rgba(20,12,8,${a})`; g.beginPath(); g.ellipse(x - U * (0.5 - (b.pose?.x || 0)), y + 1, U * w * k * Math.max(0.3, Math.abs(sx)) * (b.pose?.r > 0.5 ? 0.6 : b.pose?.S || 1), m.lh * 0.09 * k, 0, 0, 7); g.fill(); }
    if (e === 'onda') { g.fillStyle = '#48b9e8'; g.beginPath(); g.moveTo(x - U * 1.35, y + 5); g.quadraticCurveTo(x - U * 1.25, y - h * 0.75, x - U * 0.75, y - h * 0.38); g.quadraticCurveTo(x - U * 0.3, y - 2, x + U * 0.25, y + 5); g.fill(); g.fillStyle = '#eafaff'; for (let q = 0; q < 5; q++) { g.beginPath(); g.arc(x - U * (1.2 - q * 0.12), y - h * (0.42 - 0.03 * q + 0.05 * Math.sin(suave12(t) * 8 + q)), 6, 0, 7); g.fill(); } }
    b.desenhar(g, x, y, U, { rot, up, sx, sy, meio });
    if (e === 'tonto' || e === 'giro' || e === 'esmagado') { g.fillStyle = '#ffd23c'; for (let q = 0; q < 3; q++) { const a = suave12(t) * 5 + q * 2.1; estrela(x - U * 0.12 + Math.cos(a) * U * 0.22, topo + 2 + (e === 'esmagado' ? h * 0.4 : 0) + Math.sin(a) * 6, 8, a); } }
    if (est?.nome === 'vento' || e === 'empurra') { const d = e === 'empurra' ? 1 : -1; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3.5; g.lineCap = 'round'; for (let q = 0; q < 4; q++) { const a = (t * 2.4 + q * 0.29) % 1, lx = x - U * 0.4 + d * U * (a * 1.9 - 1), ly = y - h * (0.15 + q * 0.24); g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo(lx + d * U * 0.12, ly - 5, lx + d * U * 0.28, ly); g.stroke(); } if (chance(9)) solo2({ x: x - d * U * 0.6 + cam, y: y - h * Math.random(), vx: d * 260, vy: -10, cor: '#8ed06a', r: 5, d: 0.8, f: 'folha', vr: 8 }); }
    return false;
  }
  const suave12 = (t) => Math.floor(t * 12) / 12;
  function fogo(b, x, y, up, U, lado, rot) { const q = Math.floor(tJogo * 12), k = U / 420, fx = x + (lado < 0 ? -U * 0.92 : -U * 0.43), fy = y - up - (b.f.sola - 50) * k, l = U * (0.3 + 0.13 * Math.sin(q * 2.4)); for (const [cor, a, w] of [['#ff7a1c', 1, 8], ['#ffe26a', 0.55, 4.5]]) { g.fillStyle = cor; g.beginPath(); g.moveTo(fx, fy - w); g.quadraticCurveTo(fx + lado * l * a * 0.7, fy - w * 1.1, fx + lado * l * a, fy + Math.sin(q * 3.1) * 5); g.quadraticCurveTo(fx + lado * l * a * 0.7, fy + w * 1.1, fx, fy + w); g.fill(); } }
  function objeto(o) {
    const im = img[IMG[o.tipo] || o.tipo], h = Math.min(m.lh, m.U * 0.75) * ({ travesseiro: 0.5, casca: 0.6, alface: 0.62 }[o.tipo] || 0.98), w = h * im.width / im.height, x = X(o.x); if (x < -m.U * 2 || x > W + w * 2) return; let y = raiaY(o.raia) + 2, dx = m.U * 0.1, rot = 0, a = 1, k = 1, vira = 1; const q = o.usado ? c.t - o.t : -1;
    if (o.tipo === 'casca' && q >= 0) { if (q > 0.9) return; y -= Math.sin(q / 0.9 * Math.PI) * m.lh * 0.9; dx -= q * m.U * 1.2; rot = -q * 11; a = q > 0.7 ? (0.9 - q) * 5 : 1; }
    if (o.tipo === 'ventilador') { vira = o.dir > 0 ? 1 : -1; dx = o.dir > 0 ? -m.U * 1.15 : m.U * 0.5; if (q >= 0) { if (q < 1.8) { if (!C.calmo()) rot = Math.sin(q * 50) * 0.035; } else { rot = o.dir * Math.min(1.45, (q - 1.8) * 4); a = lim(3.4 - q, 0, 1); if (!a) return; } } }
    if (o.tipo === 'travesseiro' && q >= 0) { dx = -m.U * 0.3; k = 0.8; if (q > 3.2) return; } if (o.tipo === 'atalho') dx = m.U * 0.05;
    if (o.tipo === 'alface') { if (q >= 1.8) return; k = q >= 0 ? 1 - Math.floor(q / 1.8 * 4) * 0.2 : 1; }
    if (Math.abs(rot) < 1) { g.fillStyle = `rgba(20,12,8,${0.3 * a})`; g.beginPath(); g.ellipse(x + dx, raiaY(o.raia) + 1, w * 0.5, m.lh * 0.08, 0, 0, 7); g.fill(); }
    g.save(); g.globalAlpha = a; g.translate(x + dx, y); g.rotate(rot); g.scale(vira, k); g.drawImage(im, -w / 2, -h, w, h); g.restore();
    if (rep?.ks.includes(o.k) && (q < 0 || q < 1.4)) { const by = raiaY(o.raia) - h - 24 - 4 * Math.abs(Math.sin(tJogo * 4)); fa(o.dono, x + dx, by, 19); } else if (!rep && o.dono === -1 && q < 0 && seus) fa(-1, x + dx, y - h - 12 - 3 * Math.abs(Math.sin(tJogo * 3)), 11);
  }
  function rosto(k, x, y, r, base) { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(x, y + 2.5, r, 0, 7); g.fill(); g.fillStyle = COR[k]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.stroke(); if (base) { for (const d of [-0.36, 0.4]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + d * r, y - r * 0.1, r * 0.36, 0, 7); g.fill(); g.fillStyle = '#222'; g.beginPath(); g.arc(x + d * r + r * 0.1, y - r * 0.08, r * 0.15, 0, 7); g.fill(); } return; } const im = img['rosto-' + R.CARACOIS[k]]; g.drawImage(im, x - r * 0.82, y - r * 0.82, r * 1.64, r * 1.64); }
  /** fan badge; -1 is the player */
  function fa(f, x, y, r) { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(x, y + 2, r, 0, 7); g.fill(); g.fillStyle = f < 0 ? '#ffd23c' : FAS[f] || COR[f % 6]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); if (f < 0) { g.fillStyle = '#5a3200'; estrela(x, y, r * 0.66, -Math.PI / 2); return; } if (!op.donos) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.save(); g.clip(); g.drawImage(img[RETRATOS[f]], x - r * 0.98, y - r * 0.94, r * 1.96, r * 1.96); g.restore(); g.strokeStyle = FAS[f]; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); return; } g.fillStyle = '#fff'; g.font = `400 ${r * 1.15}px Titulo`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(op.donos ? op.donos[f] : C.t('c' + f).split(' ').pop()[0], x, y + r * 0.08); }
  function camera(dt) {
    const cl = c.classe(), lider = cl[0], K = m.K, L = c.L, meu = seus ? c.s[seus.primeiro] : null, media = c.s.reduce((x, s) => x + s.p, 0) / c.n; let alvo = Math.max(pos(lider) * K - W * 0.8, (meu ? meu.p * 0.4 + media * 0.6 : media) * K - W * 0.5); if (foco) alvo = c.s[foco.i].p * K - W * 0.5; if (rep) alvo = c.s[rep.i].p * K - W * 0.55; alvo = Math.min(L * K - W * 0.6, alvo); const ini = -W * (W > H ? 0.2 : 0.42);
    cam += (Math.max(ini, alvo) - cam) * Math.min(1, dt ? dt * (foco || rep ? 4 : 2.4) : 0); const perto = !rep && !jaVenceu && !foco && lider.p > L - 1.3 && !veloz, az = foco ? 1.24 : rep ? 1.15 : perto || (jaVenceu && !rep && fim < 1 && !veloz && c.t - c.s[c.ordem[0] ?? 0].chegou < 0.8) ? 1.2 : 1, k = Math.min(1, dt * 4), alvoZ = foco ? c.s[foco.i] : rep ? c.s[rep.i] : lider; zoom += (az - zoom) * k; zx += ((perto || jaVenceu && !foco ? lim(X(L), 0, W) : lim(X(alvoZ.p) - m.U * 0.4, W * 0.2, W * 0.8)) - zx) * (dt ? k : 1); zy += (raiaY(alvoZ.y) - m.lh * 0.4 - zy) * (dt ? k : 1);
  }
  function desenhar(dt) {
    const p = c.pista, cl = c.classe(), n = c.n, fimL = m.hb + m.lh * n; camera(dt); g.clearRect(0, 0, W, H);
    if (tremor > 0) tremor -= dt * 3; const tr = tremor > 0 && !C.calmo() ? Math.sin(tremor * 40) * 5 * tremor : 0; g.save(); g.beginPath(); g.rect(0, 0, W, m.base); g.clip(); g.translate(zx, zy + tr); g.scale(zoom, zoom); g.translate(-zx, -zy);
    // stands: mirrored tiles, slower than the lanes
    const f = img['fundo-' + p], fw = f.width * m.hb / FUNDO_H[p], des = (cam + W) * 0.32; for (let k = Math.floor(des / fw); k * fw < des + W; k++) { const x = k * fw - des; if (k % 2) { g.save(); g.translate(x + fw, 0); g.scale(-1, 1); g.drawImage(f, -1, -5, fw + 2, m.hb + 6); g.restore(); } else g.drawImage(f, x - 1, -5, fw + 2, m.hb + 6); }
    const rr = img['raia-' + p], ra = Math.min(m.lh, 110), rw = rr.width * ra / rr.height; g.save(); g.beginPath(); g.rect(-W, m.hb, W * 3, m.lh * n); g.clip(); for (let y = m.hb, l = 0; y < fimL; y += ra, l++) { g.save(); if (l % 2) { g.translate(0, y * 2 + ra); g.scale(1, -1); } for (let x = -((cam % rw + rw) % rw); x < W; x += rw) g.drawImage(rr, x, y - 0.5, rw + 1, ra + 1); g.restore(); } g.restore();
    for (let i = 1; i < n; i += 2) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, m.hb + i * m.lh, W, m.lh); }
    g.fillStyle = 'rgba(255,255,255,.13)'; for (let q = 5; q < c.L; q += 5) { const x = X(q); if (x > -9 && x < W) g.fillRect(x, m.hb, 5, m.lh * n); }
    for (let i = 0; i <= n; i++) { const y = m.hb + i * m.lh; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, y + 2, W, 3); g.fillStyle = '#f6f2ea'; g.fillRect(0, y - 2, W, 4.5); }
    for (const [q, cor] of [[0, 0], [c.L, 1]]) { const x = X(q), li = Math.round(m.lh * n / 22), t = m.lh * n / li; if (x < -90 || x > W + 60) continue; if (!cor) { g.fillStyle = '#f6f2ea'; g.fillRect(x, m.hb, 9, m.lh * n); } else for (let a = 0; a < li; a++) for (let b = 0; b < 3; b++) { g.fillStyle = (a + b) % 2 ? '#fff' : '#26262b'; g.beginPath(); g.roundRect(x + b * t, m.hb + a * t, t + 0.5, t + 0.5, 2.5); g.fill(); } }
    const bl = 46; for (let k = Math.floor(cam / bl); k * bl < cam + W; k++) { const x = k * bl - cam; g.fillStyle = k % 2 ? '#f4efe6' : '#e04a40'; g.beginPath(); g.roundRect(x + 1, fimL, bl - 2, 18, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.roundRect(x + 5, fimL + 2, bl - 10, 3, 2); g.fill(); }
    // two snails in the same lane: one a little higher, one a little lower
    for (const s of c.s) { const o = c.s.find((q) => q !== s && Math.abs(q.y - s.y) < 0.4 && Math.abs(q.p - s.p) < 1.3), alvo = o ? (o.i > s.i ? -0.1 : 0.07) : 0; desvio[s.i] = (desvio[s.i] || 0) + (alvo - (desvio[s.i] || 0)) * Math.min(1, dt * 5); }
    const longe = []; for (const o of c.obj) if (o.usado || o.tipo !== 'atalho') objeto(o); const v = [...c.s].sort((a, b) => (a.y + (desvio[a.i] || 0)) - (b.y + (desvio[b.i] || 0)) + (a.est?.nome === 'voa' ? 9 : 0) - (b.est?.nome === 'voa' ? 9 : 0)); for (const s of v) if (caracol(s, dt)) longe.push(s); for (const o of c.obj) if (!o.usado && o.tipo === 'atalho') objeto(o);
    if (dt) moveParticulas(dt); for (const q of part) if (!q.tela) pinta(q, q.x - cam);
    if (p === 'chuva') { g.strokeStyle = 'rgba(215,235,255,.4)'; g.lineWidth = 1.6; g.beginPath(); for (let k = 0; k < 46; k++) { const x = ((k * 97.3 - tJogo * 90) % (W + 40) + W + 40) % (W + 40), y = (k * 61.7 + tJogo * 620) % fimL; g.moveTo(x, y); g.lineTo(x - 3, y + 15); } g.stroke(); if (dt && Math.random() < dt * 14) solta({ x: cam + Math.random() * W, y: sorte(m.hb, fimL), f: 'gota', solo: 1, cor: '#d9efff', r: 2.5, d: 0.35 }); }
    lum += ((c.apagao > 0 ? 0.8 : 0) - lum) * Math.min(1, dt * 7); if (lum > 0.02) { g.fillStyle = `rgba(6,8,26,${lum})`; g.fillRect(-W, -9, W * 3, H + 18); if (lum > 0.4) c.s.forEach((s) => { const b = B[s.i], k = m.U / 420, x = X(pos(s)) - m.U + (b.pose?.x || 0) * m.U, y = raiaY(s.y); if (s.est?.nome !== 'tunel') for (const [px, py, rx, ry] of b.vistas || []) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + px * k, y + (py - b.f.sola) * k, rx * k, ry * k, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(x + (px + b.olhar[0] * rx) * k, y + (py - b.f.sola + b.olhar[1] * ry) * k, rx * k * 0.5, 0, 7); g.fill(); } }); }
    if (relampago > 0) { relampago -= dt * 2; g.fillStyle = `rgba(255,255,255,${Math.max(0, relampago) * (C.calmo() ? 0.2 : 0.6)})`; g.fillRect(-W, -9, W * 3, H + 18); }
    for (const s of longe) { const y = raiaY(s.y) - m.lh * 0.36, r = Math.min(19, m.lh * 0.36); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(3, y); g.lineTo(13, y - 8); g.lineTo(13, y + 8); g.fill(); rosto(s.k, 16 + r, y, r, s.base); }
    if (seus) marcas(); selos(dt); g.restore();
    for (const q of etq) { q.t += dt; if (q.t > 1.7 || rep) continue; const s = c.s[q.i], h = m.U * B[q.i].f.alto / 420; g.font = `400 ${Math.max(14, Math.min(19, m.U * 0.15))}px Titulo`; const w = g.measureText(nome(q.i)).width + 20, x = lim(X(s.p) - m.U * 0.5 - w / 2, 6, W - w - 6), y = raiaY(s.y) + 2; g.globalAlpha = Math.min(1, (1.7 - q.t) * 4); g.fillStyle = COR[s.k]; g.beginPath(); g.roundRect(x, y - 12, w, 24, 12); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.fillStyle = s.k === 2 ? '#4a3000' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nome(q.i), x + w / 2, y + 1.5); g.globalAlpha = 1; }
    if (!rep) faixa(cl, dt); for (const q of part) if (q.tela) pinta(q, q.x);
    if (contagem > 0) { const k = Math.ceil(contagem), q = contagem - k + 1, r = Math.min(W, H) * 0.26; g.save(); g.translate(W / 2, m.hb + m.lh * c.n * 0.45); g.scale(0.7 + 0.5 * q, 0.7 + 0.5 * q); g.globalAlpha = Math.min(1, q * 3); g.font = `400 ${r * 1.5}px Titulo`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#8d2019'; g.fillText(k, 0, 9); g.fillStyle = '#ffd23c'; g.fillText(k, 0, 0); g.restore(); }
    if (rep) { g.save(); g.translate(18, 22); g.rotate(-0.03); g.font = '400 24px Titulo'; const w = g.measureText('REPLAY').width + 24; g.fillStyle = Math.sin(tJogo * 5) > -0.4 ? '#e8483f' : '#c9372f'; g.beginPath(); g.roundRect(0, 0, w, 38, 14); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('REPLAY', 12, 20.5); g.restore(); }
  }
  // your winner wears a star, your last one a turtle-slow tag
  function marcas() {
    for (const [i, f] of [[seus.primeiro, 1], [seus.ultimo, 0]]) { if (i == null) continue; const s = c.s[i]; if (!s || s.est?.nome === 'tunel' || s.est?.nome === 'voa') continue; const h = m.U * B[i].f.alto / 420, x = X(pos(s)) - m.U * 0.6, y = raiaY(posY(s)) - h - 12 - 3 * Math.abs(Math.sin(tJogo * 3 + i)); if (x < -10) continue; if (f) fa(-1, x, y, 13); else { g.font = '400 14px Titulo'; const tx = C.t('vai6'), w = g.measureText(tx).width + 14; g.fillStyle = '#6b4027'; g.beginPath(); g.roundRect(x - w / 2, y - 11, w, 21, 9); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tx, x, y); } }
  }
  function selos(dt) { ondas = ondas.filter((o) => (o.t += dt) < 1.3); for (const o of ondas) { const s = c.s[o.i], q = Math.min(1, o.t * 6), k = q + 0.3 * Math.exp(-o.t * 8) * Math.sin(o.t * 28), x = lim(X(s.p) - m.U * 0.4, 80, W - 80), y = Math.max(m.hb * 0.7, raiaY(s.y) - m.U * 0.75) - o.t * 12; g.save(); g.globalAlpha = Math.min(1, (1.3 - o.t) * 4); g.translate(x, y); g.rotate(-0.07); g.scale(k, k); g.font = '400 34px Titulo'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#a3251d'; g.strokeText(C.t('combo'), 0, 0); g.fillStyle = '#ffd23c'; g.fillText(C.t('combo'), 0, 0); g.restore(); } }
  // current order + progress along the whole track + where your traps are waiting
  function faixa(cl, dt) {
    const n = c.n, cab = Math.min(W - 74, 520), larg = cab * (n < 6 ? Math.max(0.6, n / 6) : 1), passo = larg / n, r = m.baixo ? 15 : Math.min(21, passo * 0.34), x0 = 10 + (W > 700 ? (W - larg) / 2 - 10 : 0), y = 10 + r;
    g.fillStyle = 'rgba(12,28,34,.62)'; g.beginPath(); g.roundRect(x0 - 4, 5, larg + 6, r * 2 + 34, 16); g.fill(); g.textAlign = 'left'; g.textBaseline = 'middle';
    cl.forEach((s, k) => { const o = ordemY[s.i] ?? k; ordemY[s.i] = o + (k - o) * Math.min(1, dt ? dt * 7 : 1); });
    for (let k = 0; k < n; k++) { g.font = '400 14px Titulo'; g.fillStyle = k ? '#fff' : '#ffd23c'; g.fillText(k + 1, x0 + passo * k + 3, y); }
    [...cl].reverse().forEach((s) => { const k = ordemY[s.i], x = x0 + passo * k + 14 + r, yy = y - Math.sin(Math.abs(k - Math.round(k)) * Math.PI) * 6; rosto(s.k, x, yy, r, s.base); if (seus?.primeiro === s.i) fa(-1, x + r * 0.7, yy + r * 0.65, 8); });
    const by = y + r + 16, bx = x0 + 8, bw = larg - 18; g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.roundRect(bx, by - 2.5, bw, 5, 3); g.fill(); g.fillStyle = '#fff'; g.fillRect(bx + bw - 3, by - 7, 4, 14); if (seus) for (const o of c.obj) if (o.dono === -1 && !o.usado) { const im = img[IMG[o.tipo] || o.tipo], h = 17, w = Math.min(22, h * im.width / im.height); g.drawImage(im, bx + o.x / c.L * bw - w / 2, by - 15, w, h); }
    [...cl].reverse().forEach((s) => { g.fillStyle = COR[s.k]; g.beginPath(); g.arc(bx + Math.min(1, s.p / c.L) * bw, by, 6, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); });
  }
  // ---- your plan, always in sight under the commentator: each trap shows who it caught
  const rostoH = (q, cl = 'p') => (q.base ? `<span class="rosto ${cl} olhinho" style="--c:${COR[q.k]}"><u></u><u></u></span>` : `<img class="rosto ${cl}" style="--c:${COR[q.k]}" src="img/rosto-${R.CARACOIS[q.k]}.webp" alt="${nomeQ(q)}">`);
  function painel() { const p = el('plano'); if (!seus) { p.innerHTML = ''; return; } p.innerHTML = `<span class="ap"><b>★</b>${rostoH(c.s[seus.primeiro])}</span>${seus.ultimo != null ? `<span class="ap ul"><b>${C.t('vai6')}</b>${rostoH(c.s[seus.ultimo])}</span>` : ''}${c.obj.filter((o) => o.dono === -1).map((o) => `<span class="ar ${o.usado ? 'foi' : ''}"><img src="img/${IMG[o.tipo] || o.tipo}.webp" alt="${C.t(o.tipo)}">${o.usado ? rostoH(c.s[o.quem]) : '<i>?</i>'}</span>`).join('')}`; }
  // ---- main loop: rules at a fixed step, everything else interpolated
  function mirar() { // short slow motion right before a trap that matters goes off
    if (veloz || foco || folga > 0 || (!rep && lentos >= 4)) return; for (const s of c.s) if (c.livre(s)) for (const o of c.obj) if (!o.usado && o.raia === s.raia && !o.viu?.[s.i] && o.x > s.p && o.x - s.p < 0.42 && s.v > 0.2 && (rep ? rep.ks.includes(o.k) : !seus || o.dono === -1 || s.i === seus.primeiro || c.t - s.ult < 3)) { foco = { i: s.i, t: 0 }; lentos++; return; }
  }
  function quadro(agora) {
    if (!ativo) return; raf = requestAnimationFrame(quadro); const dt = Math.min(0.05, (agora - ult) / 1000 || 0.016); ult = agora; let dj = dt; palma -= dt; folga -= dt;
    if (contagem > 0) { const a = Math.ceil(contagem); contagem -= dt * 1.7; const b = Math.ceil(contagem); if (a !== b) { if (b > 0) A.tocar('conta', { v: 0.7, passo: 3 - b }); else { A.tocar('sino', { v: 0.7 }); c.s.forEach((s) => B[s.i].chute(0.8)); querDizer('largada', null, null, 4); C.vibrar(60, 160); } } }
    else {
      mirar(); if (foco && (foco.t += dt) > 1.05) { foco = null; folga = 1.6; }
      const l = c.classe(), disputa = !jaVenceu && l[0].p > c.L - 0.9 && l[0].p - l[1].p < 0.9, alvo = foco ? (foco.t < 0.85 ? 0.42 : 0.8) : rep ? 0.8 : disputa ? 0.4 : 1; lento += (alvo - lento) * Math.min(1, dt * 9); dj = dt * (veloz ? 7 : jaVenceu && !rep && c.t - c.s[c.ordem[0]].chegou > 1.2 ? 1.7 : lento);
      acc += dj; while (acc >= R.DT && !c.fim) { acc -= R.DT; c.s.forEach((s) => { s.ant = s.p; s.antY = s.y; }); c.passo(); while (ev < c.ev.length) evento(c.ev[ev++]); if (rep && c.t >= rep.t1) break; }
      if (rep) { if (c.t >= rep.t1 || c.fim) { proximoReplay(); return; } } else if (c.fim) { acc = 0; fim += dt; if (fim > (veloz ? 0.3 : 1.3)) { const feita = c, volta = aoFim; parar(); volta(feita); return; } }
    }
    tJogo += dj; narrar(dt); desenhar(veloz ? dt : dj);
  }
  // ---- replays: the race is the same for the same seed, so it is simply run again up to the good part
  /** the two best moments: chains, your traps, what hit your snail, whoever was winning */
  function momentos(feita, meus) {
    const v = []; for (const q of feita.toques) { const u = v[v.length - 1], o = q.k >= 0 ? feita.obj[q.k] : null, nota = 1 + (q.combo ? 2 : 0) + (o?.dono === -1 && meus ? 2 : 0) + (meus && q.quem === meus.primeiro ? 1.5 : 0) + (q.lugar === 0 ? 1.5 : 0) + q.t / feita.t; if (u && q.t - u.fim < 1.6 && q.t - u.ini < 3) { u.fim = q.t; u.nota += nota * 0.6; if (o) u.ks.push(q.k); } else if (o) v.push({ ini: q.t, fim: q.t, nota, ks: [q.k], i: q.quem }); }
    return v.sort((a, b) => b.nota - a.nota).slice(0, 2).sort((a, b) => a.ini - b.ini).map((q) => ({ ks: q.ks, i: q.i, t0: Math.max(0.3, q.ini - 1), t1: q.fim + 1.7 }));
  }
  let filaRep = [], opRep = null;
  function replay(o, lista, terminou) { filaRep = [...lista]; opRep = o; aoFim = terminou; proximoReplay(); }
  function proximoReplay() {
    const q = filaRep.shift(); if (!q) { const volta = aoFim; parar(); volta(); return; } preparar(opRep); rep = q; while (c.t < q.t0) { c.s.forEach((s) => { s.ant = s.p; s.antY = s.y; }); c.passo(); } ev = c.ev.length; jaVenceu = c.ordem.length > 0; contagem = 0; mostrar(true); cam = c.s[q.i].p * m.K - W * 0.55; zoom = 1.15; B.forEach((b, i) => { for (let k = 0; k < 8; k++) b.passo(1 / 12, c.s[i].v, c.s[i].est?.h || ''); }); if (!lacos.clima) ambiente(true); A.tocar('rebobina', { v: 0.4 });
    mostrarFala(q.ks.map((k) => { const o = c.obj[k]; return `<span class="ar">${opRep.selo(o.dono)}<img src="img/${IMG[o.tipo] || o.tipo}.webp" alt="${C.t(o.tipo)}"></span>`; }).join('<b>+</b>') + `<b>→</b>${rostoH(c.s[q.i])}`, true); el('pular').hidden = false; seguir();
  }
  // ---- input: clapping never changes the race
  cv.addEventListener('pointerdown', (e) => { if (!ativo) return; if (rep) { pular(); return; } if (contagem > 0) return; const x = e.clientX, y = e.clientY; for (let k = 0; k < 5; k++) solta({ x, y, vx: sorte(-95, 95), vy: sorte(-190, -60), g: 260, cor: COR[Math.random() * 6 | 0], r: 6, d: 0.7, f: k % 2 ? 'papel' : 'estrela', vr: 9, tela: 1 }); if (palma <= 0) { palma = 0.12; som('palma', { v: 0.35 }); } C.vibrar(10, 80); });
  function mostrar(v) { cv.hidden = !v; el('narra').hidden = !v; el('pausa').hidden = !v || !!rep; el('pular').hidden = !rep; el('plano').hidden = !v || !seus || !!rep; document.documentElement.classList.toggle('rep', !!rep && v); }
  function preparar(o) {
    op = o; c = new R.Corrida(o); seus = o.seus || null; rep = null; part = []; etq = []; ordemY = []; ondas = []; quemE = []; desvio = []; acc = fim = ev = lum = tremor = relampago = lentos = folga = 0; lento = zoom = 1; foco = null; veloz = jaVenceu = false; espera = null; tJogo = 0; fala = { peso: 0, t: 9, min: 0 };
    B = c.s.map((s) => Boneco.criar(idB(s), s.i)); cv.hidden = false; if (!g) g = C.tela(cv, medir); else medir(cv.clientWidth || W, cv.clientHeight || H);
  }
  /** o = Regras.Corrida options + seus: {primeiro, ultimo}, selo(dono) -> html badge, donos: [initials] in the group game */
  function comecar(o, terminou) { congelar(); preparar(o); aoFim = terminou; contagem = 3; el('fala').textContent = C.t('p-' + o.pista); mostrar(true); painel(); cam = -W * (W > H ? 0.2 : 0.42); zy = m.hb + m.lh; zx = W / 2; ambiente(true); A.tocar('conta', { v: 0.7, passo: 0 }); try { window.Casca?.telaAcesa(true); } catch { /* old shell */ } seguir(); }
  function seguir() { if (!c || ativo) return; ativo = true; ult = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(quadro); }
  function congelar() { ativo = false; cancelAnimationFrame(raf); }
  function parar() { congelar(); rep = null; filaRep = []; mostrar(false); c = null; ambiente(false); B.forEach((b) => b.fim()); B = []; try { window.Casca?.telaAcesa(false); } catch { /* old shell */ } }
  function pular() { if (rep) { congelar(); filaRep.length ? proximoReplay() : (() => { const volta = aoFim; parar(); volta(); })(); return; } veloz = true; foco = null; el('pular').hidden = true; }
  return { carregar, comecar, replay, momentos, seguir, congelar, parar, pular, S, COR, FAS, RETRATOS, IMG, rostoH, nomeQ, idB, get correndo() { return !!c; }, get corrida() { return c; }, get emReplay() { return !!rep; } };
})();
