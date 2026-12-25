// Clássico com poderes: tudo o que se vê. Regras em poderes.js; a grade, os navios e o posicionamento são os do Clássico (classico.js), que chega aqui como K.
const Arsenal = (() => {
  'use strict';
  const $ = (q) => document.querySelector(q), W = Poderes, F = Frota, C = Carta, S = Cena, t = Comum.t, espera = Cena.espera, CREME = '#f6f3e2';
  // desenho de cada poder e habilidade numa caixa de 24, só em traço: serve ao HTML e ao mar
  const ICO = {
    luneta: 'M3 15l11-6 3 5-11 5zM14 9l4-3 3.5 6L17 14M8 18l-2 4M10 17l3 5', estilhaco: 'M12 12L5 5M12 12l8-6M12 12l-8 6M12 12l7 7M12 12V3M4 5a1 1 0 1 0 2 0 1 1 0 1 0-2 0M19 6a1 1 0 1 0 2 0 1 1 0 1 0-2 0M3 18a1 1 0 1 0 2 0 1 1 0 1 0-2 0M18 19a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
    salva: 'M3 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M13 16a4 4 0 1 0 8 0 4 4 0 1 0-8 0M14 5l5-2M15 9l5-1M4 16l5-2M4 20l5-2', ricochete: 'M2 17c1-9 5-9 6 0 1-7 5-7 6 0 1-5 3-5 4 0M18.5 18a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0M2 21h20',
    nevoa: 'M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 0 4 4 0 0 1 1 8zM4 18h12M8 22h12', manobra: 'M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10M12 2v20M2 12h20M5 5l14 14M19 5L5 19', remendo: 'M3 9l12 12 6-6L9 3zM8 8l.1.1M16 16l.1.1M9 14l5-5M12 6l-6 6', fogo: 'M12 2c1 5 6 7 6 13a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-3 2-6 1-10zM10 18a2 2 0 0 0 4 0c0-2-2-2-2-4-1 2-2 2-2 4',
    paiol: 'M6 4h12c2 5 2 11 0 16H6C4 15 4 9 6 4zM5 8.500h14M5 15.500h14', couraca: 'M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5zM12 6v12M8 10h8', revide: 'M20 17a8 8 0 1 0-15-6M2 7l3 5 5-3M12 15a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0', vigia: 'M8 21c4 0 3-4 5-6s4-3 4-7a6 6 0 0 0-12 0M9 9a2.500 2.500 0 0 1 5 0c0 2-3 2-3 5M20 4c2 3 2 6 0 9', escapa: 'M9 3v13M9 4c6 2 8 6 8 11H9M3 17h17l-3 4H6zM2 8h4M1 12h5',
    capitao: 'M2 15c1-6 4-9 10-9s9 3 10 9c-6-2-14-2-20 0zM5 15c4 4 10 4 14 0M12 9v3M10 10.500h4', dois: 'M4 5h9v13H4zM11 8h9v13h-9M7 9h3M14 12h3', polvora: 'M6 4h12c2 5 2 11 0 16H6C4 15 4 9 6 4zM5 8.500h14M5 15.500h14',
  };
  const COR = { luneta: '#1f7f8c', estilhaco: '#a8551c', salva: '#34495e', ricochete: '#8a6a10', nevoa: '#6d7f8c', manobra: '#2f7a4a', remendo: '#8c5a34', fogo: '#c2371c', paiol: '#7a5418', couraca: '#46586b', revide: '#b02e1c', vigia: '#5b4a8c', escapa: '#1f7f8c', capitao: '#b02e1c', dois: '#34495e', polvora: '#7a5418' };
  const svg = (id) => `<svg viewBox="0 0 24 24"><path d="${ICO[id]}"/></svg>`, disco = (id, mais = '') => `<i class="dk ${mais}" style="--c:${COR[id]}">${svg(id)}</i>`;
  let K = null, e = null, arma = null, alvos = [], pops = [], lentes = [], desliza = null, escolha = [], para = null, demoN = 0;
  let guia = 0, vePol = false, casco = null;
  const prog = () => K.h.prog, cara = (c) => `arte/${c === 3 ? 'fantasma' : 'cap-' + c}.webp`, minha = () => arma === 'remendo' || arma === 'manobra', visto = (id) => !!prog().viu['n_' + id];
  /** frase do poder no nível em que está */
  const pd = (p, nv) => 'pd_' + p + (nv < 2 && W.SOBE[p] ? '1' : ''), nivelMeu = (p) => (K.cfg?.niv || W.niveis(prog().passo, prog().pod))[p];
  const marca = (v) => (v.t === 'poder' || v.t === 'dom' ? v.id : v.t), rotulo = (v) => (([a, ...b]) => a.toUpperCase() + b.join(''))(v.t === 'poder' ? t('p_' + v.id) : v.t === 'dom' ? t('b_' + Object.keys(W.HAB).find((b) => W.HAB[b] === v.id)) : t('m_' + v.t));

  // ---------- telas: cartazes da campanha, escolha dos poderes
  function menu() { // o que ainda não veio fica só com o número
    const v = prog().passo; return `<div class="cartazes oito">${W.CAMPANHA.map((q, i) => (i > v ? `<button class="mini fechada" disabled><img src="${cara(q.cap)}" alt=""><b>${t('batalha', { n: i + 1 })}</b></button>` : `<button class="mini ${i === v ? 'agora' : ''}" data-cl="pcamp" data-n="${i}" aria-label="${t('batalha', { n: i + 1 })}, ${t('cap' + q.cap)}, ${rotulo(q.novo)}"><img src="${cara(q.cap)}" alt="">${disco(marca(q.novo), 'medalha')}<b>${rotulo(q.novo)}</b>${i < v ? '<i class="ok">✓</i>' : ''}</button>`)).join('')}</div>`;
  }
  /** partida livre: só o que já foi apresentado; null enquanto não há pólvora */
  function livre() { const { passo, pod } = prog(), s = W.saber(passo, pod); return s.polvora ? { ...s, caps: pod > 0 ? 4 : Math.min(4, 1 + Math.floor(passo / 4)) } : null; }
  function abrirLivre(q) { const s = livre(); if (!s) return; q.cap = Math.min(q.cap, s.caps); abrir({ ...q, camp: -1, pod: -1, tem: s.poderes, dons: s.dons, polvora: true, vagas: s.vagas, niv: W.niveis(prog().passo, prog().pod), dele: s.capitao ? W.DELES[q.cap].filter((p) => s.poderes.includes(p)) : [] }); }
  function abrir(q) { // só pergunta quando há o que escolher; o poder da batalha já vem na mão
    para = q; const novo = q.novo?.t === 'poder' ? [q.novo.id] : []; q.preso = q.vagas > 1 && q.pod === prog().passo ? novo[0] : null;
    escolha = [...novo, ...prog().arm.filter((p) => q.tem.includes(p)), ...[...q.tem].reverse()].filter((p, i, v) => v.indexOf(p) === i).slice(0, q.vagas); if (q.tem.length <= q.vagas) return partir(); preparo(escolha[0]);
  }
  function preparo(ve) {
    const q = para, s = $('#tela').scrollTop; K.h.tela('carta classico preparo', `<div class="topo"><h2>${t('cap' + q.cap)}</h2><button class="ico" data-cl="pmenu" data-t-aria="fechar"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><div class="cmenu"><div class="rival"><img src="${cara(q.cap)}" alt=""><div>${q.dele.map((p) => `<span>${disco(p)}<b>${t('p_' + p)}</b></span>`).join('')}</div></div>
      <div class="palco"><canvas width="500" height="300"></canvas><p><b>${t('p_' + ve)}:</b> ${t(pd(ve, q.niv[ve]))}</p></div><h3>${t(q.vagas > 1 ? 'leve' : 'leve1', { n: q.vagas })}</h3><div class="oito pds">${q.tem.map((p) => `<button class="${escolha.includes(p) ? 'sel' : ''}" data-cl="pega" data-p="${p}">${disco(p)}<b>${t('p_' + p)}</b></button>`).join('')}</div></div><div class="fixo"><button class="bt" data-cl="partir" ${escolha.length ? '' : 'disabled'} data-t="posFrota"></button></div>`); $('#tela').scrollTop = s; demo($('.palco canvas'), ve, q.niv[ve]);
  }
  function pega(p) { if (p === para.preso) return preparo(p); if (escolha.includes(p)) { if (escolha.length > 1) escolha = escolha.filter((q) => q !== p); } else { escolha.push(p); if (escolha.length > para.vagas) escolha.splice(escolha.findIndex((q) => q !== para.preso), 1); } preparo(p); }
  function partir() { prog().arm = [...escolha]; K.h.guardar(); K.comecar({ ...para, poder: true, meus: [...escolha] }); }

  // ---------- novidade: cena curta e uma frase, apontando para a coisa, na primeira vez em que ela serve
  async function apresenta(id, x, y, cena = true) { if (visto(id)) return; await K.h.explica('n_' + id, x, y, false, undefined, cena ? (d) => { const cv = document.createElement('canvas'); cv.width = 500; cv.height = 300; d.prepend(cv); demo(cv, id, nivelMeu(id) || 2); } : null); K.sujar(); if (K.fase === 'luta') barra(); }

  // ---------- palquinho: cada poder encenado em 5x3 casas, em laço
  function demo(cv, id, nv = 2) { // nv 'sobe': alterna o jeito antigo e o novo
    if (!cv) return; const eu = ++demoN, g = cv.getContext('2d'), c = 46, u = cv.width / 250; let t0 = 0; g.setTransform(u, 0, 0, u, 0, 0);
    const xis = (x, y) => Navio.partes(g, [false], (x + 0.5) * c + 10, (y + 0.5) * c + 6, 0, c), anel = (x, y) => K.anelAgua(g, (x + 0.5) * c + 10, (y + 0.5) * c + 6, c), em = (x, y) => [(x + 0.5) * c + 10, (y + 0.5) * c + 6];
    const nau = (x, y, a = 1, tipo = 'fragata') => { g.save(); Navio.desenhar(g, tipo, x * c + 10, (y + 0.5) * c + 6, 0, c, { T: 0, alfa: a }); g.restore(); }, bala = (T, q, d, x, y, de = [0, 3.4]) => { const f = (T - q) / d; if (f < 0 || f > 1) return; const [x0, y0] = em(...de), [x1, y1] = em(x, y); g.fillStyle = C.TINTA; g.beginPath(); g.arc(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f - Math.sin(f * Math.PI) * 26, 7, 0, 7); g.fill(); };
    const barril = (x, y, se) => { if (se) pino(g, 'polvora', x, y, 12); };
    const CENA = {
      polvora: (T) => {
        // Exemplo com quatro barris já guardados e uma luneta de custo seis.
        const pt = Comum.idioma === 'pt', etapa = Math.min(2,Math.floor(T/2.5));
        const total = 4 + etapa;
        g.fillStyle='#143846'; g.fillRect(0,0,250,150);
        g.textAlign='center'; g.textBaseline='middle';
        g.font='bold 17px Corpo, sans-serif'; g.fillStyle='#fff3d6';
        g.fillText((pt ? ['Você tem 4 barris','Sua vez começa  +1','Acertou um navio  +1'] : ['You have 4 barrels','Your turn starts  +1','You hit a ship  +1'])[etapa],125,22);
        for(let i=0;i<6;i++){
          const x=30+i*38;
          g.fillStyle=i<total?'#ffcf75':'#355361';
          g.beginPath();g.roundRect(x-16,43,32,44,7);g.fill();
          if(i<total)pino(g,'polvora',x,65,13);
        }
        g.fillStyle=total===6?'#9ae2bb':'#fff3d6';
        g.fillText(total+' / 6   '+(pt ? (total===6?'Use a luneta':'Para usar a luneta') : (total===6?'Use the spyglass':'For the spyglass')),125,116);
      },
      revide: (T) => { nau(2.5, 1); bala(T, 0.2, 0.6, 2, 1); if (T > 0.8) xis(2, 1); if (T > 1) { const f = Math.min(1, (T - 1) / 0.8), [x0, y0] = em(2, 1), [x1, y1] = em(0, 2); if (f < 1) { g.fillStyle = C.VERM; g.beginPath(); g.arc(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f - Math.sin(f * Math.PI) * 26, 7, 0, 7); g.fill(); } else S.fogo(g, x1, y1, c * 0.4, T * 9); pino(g, 'revide', ...em(2, 0.1), 14); } },
      couraca: (T) => { nau(2, 1, 1, 'galeao'); bala(T, 0.1, 0.5, 2, 1); if (T > 0.6 && T < 1.6) pino(g, 'couraca', ...em(2, 1), 18); bala(T, 1.4, 0.5, 2, 1); if (T > 1.9) xis(2, 1); },
      vigia: (T) => { nau(3.5, 1, T > 1 ? Math.min(0.8, T - 1) : 0.12, 'brigue'); bala(T, 0.1, 0.6, 1, 1); if (T > 0.7) { anel(1, 1); g.strokeStyle = '#f3d37a'; g.lineWidth = 4; for (const a of [0, Math.PI]) { g.beginPath(); g.arc(...em(1, 1), c * (0.36 + 0.1 * Math.sin(T * 9)), a - 0.6, a + 0.6); g.stroke(); } pino(g, 'vigia', ...em(1, 0.05), 13); } },
      escapa: (T) => { const f = suave((T - 0.6) / 0.6); nau(1 + 2 * f, 1 - f, 1, 'chalupa'); bala(T, 0.1, 0.6, 1, 1); if (T > 0.7) anel(1, 1); },
      paiol: (T) => { nau(2.5, 1, 1, 'nau'); pino(g, 'luneta', ...em(4, 0), 20, T > 1.3 ? 1 : 0.45); const f = suave((T - 0.4) / 0.9); barril(...em(1.5 + 2.4 * f, 1 - f), T > 0.3 && T < 1.3); },
      luneta: (T, nv) => { if (nv < 2) { const f = Math.min(1, T / 0.8), [x, y] = em(0.5 + f, 0.5); g.save(); g.beginPath(); g.arc(x, y, c * 1.02, 0, 7); g.fillStyle = '#ffffff33'; g.fill(); g.clip(); if (T > 0.8) nau(2.5, 1, Math.min(0.95, (T - 0.8) * 3)); g.restore(); return lente(g, x, y, c * 1.02); } const f = Math.min(1, T / 0.8), x = 0.5 + 1.5 * f; g.save(); g.beginPath(); g.arc(...em(x, 1), c * 1.45, 0, 7); g.fillStyle = '#ffffff33'; g.fill(); g.clip(); if (T > 0.8) nau(2.500, 1, Math.min(0.95, (T - 0.8) * 3)); g.restore(); lente(g, ...em(x, 1), c * 1.45); },
      estilhaco: (T, nv) => { nau(2.5, 1, 0.3); [[1, 0], [2, 1], [3, 2]].slice(0, nv < 2 ? 2 : 3).forEach(([x, y], i) => { bala(T, 0.2 + i * 0.15, 0.6, x, y); if (T > 0.8 + i * 0.15) (i === 1 ? xis : anel)(x, y); }); },
      salva: (T) => { nau(2.5, 1, 0.3); [[0, 0], [3, 1]].forEach(([x, y], i) => { bala(T, 0.2 + i * 0.2, 0.6, x, y); if (T > 0.8 + i * 0.2) (i ? xis : anel)(x, y); }); },
      ricochete: (T, nv) => { const q = nv < 2 ? [0, 1, 2] : [0, 1, 2, 3, 4], u = q.at(-1); nau(u + 1.5, 1, 0.3); q.forEach((x) => { bala(T, 0.1 + x * 0.36, 0.36, x, 1, x ? [x - 1, 1] : [-1, 2]); if (T > 0.46 + x * 0.36) (x === u ? xis : anel)(x, 1); }); },
      nevoa: (T) => { nau(2.5, 1); for (let i = 0; i < 5; i++) bruma(g, ...em(0.6 + i * 0.95 - Math.max(0, 0.8 - T) * 5, 1 + (i % 2) * 0.3), c * 0.95, 0.75); bala(T, 1, 0.6, 2, 1); if (T > 1.6) duvida(g, ...em(2, 1), c); },
      manobra: (T) => { const f = suave((T - 0.2) / 0.8); nau(2.5, f * 2); bala(T, 1.1, 0.6, 2, 0); if (T > 1.7) anel(2, 0); },
      remendo: (T) => { nau(2.5, 1); if (T < 1) xis(2, 1); pino(g, 'remendo', ...em(2, 1 - Math.abs(Math.sin(T * 7)) * 0.4 * (T < 1.2)), 15, Math.max(0, Math.min(1, 3.4 - T * 2))); },
      fogo: (T) => { nau(2.5, 1, 0.4); bala(T, 0.2, 0.6, 2, 1); if (T > 0.8) xis(2, 1); if (T > 0.8 && T < 2) S.fogo(g, ...em(2 + suave((T - 1) / 0.6), 1), c * 0.45, T * 9); if (T > 1.6) xis(3, 1); },
    };
    const quadro = (ag) => { if (eu !== demoN || !cv.isConnected) return; t0 ||= ag; const seg = (ag - t0) / 1000, T = id === 'polvora' ? (Comum.calmo() ? 6 : seg % 7.5) : Comum.calmo() ? 2.2 : seg % 2.8, n = nv === 'sobe' ? 1 + Math.floor(seg / 2.8) % 2 : nv; g.fillStyle = '#4f98a0'; g.fillRect(0, 0, 250, 150); g.strokeStyle = '#17333d77'; g.lineWidth = 1; for (let i = 0; i <= 5; i++) { g.beginPath(); g.moveTo(10 + i * c, 6); g.lineTo(10 + i * c, 6 + c * 3); if (i < 4) { g.moveTo(10, 6 + i * c); g.lineTo(240, 6 + i * c); } g.stroke(); } g.save(); CENA[id]?.(T, n); g.restore(); if (nv === 'sobe') { g.fillStyle = C.TINTA; g.beginPath(); g.roundRect(12, 118, 74, 24, 6); g.fill(); g.fillStyle = '#fff6e6'; g.font = '800 15px Corpo, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t(n < 2 ? 'antes' : 'agora'), 49, 131); } g.globalAlpha = 1; requestAnimationFrame(quadro); }; requestAnimationFrame(quadro);
  }

  // ---------- desenhos no mar
  const suave = (f) => { f = Math.max(0, Math.min(1, f)); return f * f * (3 - 2 * f); };
  function lente(g, x, y, r) { for (const [cor, w] of [[C.TINTA, 9], ['#c18b22', 5.5], ['#f3d37a', 1.6]]) { g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } g.strokeStyle = '#ffffff99'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r * 0.84, 3.6, 4.5); g.stroke(); }
  function bruma(g, x, y, r, a) { const z = g.createRadialGradient(x, y, r * 0.1, x, y, r); z.addColorStop(0, `rgba(246,247,242,${a})`); z.addColorStop(0.55, `rgba(232,237,234,${a * 0.75})`); z.addColorStop(1, 'rgba(232,237,234,0)'); g.fillStyle = z; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  function duvida(g, x, y, c) { bruma(g, x, y, c * 0.62, 1); g.fillStyle = C.TINTA; g.font = `800 ${c * 0.6}px Corpo, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', x, y + c * 0.04); }
  function pino(g, id, x, y, r, a = 1) { g.save(); g.globalAlpha = a; g.fillStyle = COR[id]; g.strokeStyle = CREME; g.lineWidth = Math.max(1.2, r * 0.16); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); const k = r * 1.25 / 24; g.translate(x - 12 * k, y - 12 * k); g.scale(k, k); g.strokeStyle = '#fffaf0'; g.lineWidth = 2.2; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(ICO[id])); g.restore(); }
  /** o que este mar deixou ver além de água e acerto: visto pela luneta, som ouvido pelo brigue, névoa, rastro da chalupa */
  function marcas(g, A, mar) {
    const c = A.c, em = (q) => { const [x, y] = q.split(',').map(Number); return [A.x + (x + 0.5) * c, A.y + (y + 0.5) * c]; };
    if (mar.rasto && mar.barcos.some((b) => W.HAB[b.tipo] === 'escapa' && !F.afundou(b))) { const x0 = Math.max(0, mar.rasto.x - 2), y0 = Math.max(0, mar.rasto.y - 2), x1 = Math.min(mar.n, mar.rasto.x + 3), y1 = Math.min(mar.n, mar.rasto.y + 3); g.save(); g.setLineDash([c * 0.22, c * 0.16]); for (const [cor, w] of [[C.TINTA, 4], ['#f3d37a', 2.2]]) { g.strokeStyle = cor; g.lineWidth = w * Math.min(1, c / 26); g.strokeRect(A.x + x0 * c + 2, A.y + y0 * c + 2, (x1 - x0) * c - 4, (y1 - y0) * c - 4); } g.restore(); }
    for (const q in mar.sabe) { const [x, y] = em(q); if (mar.sabe[q] === 'vazio') { g.fillStyle = '#fdfef8'; g.globalAlpha = 0.9; g.beginPath(); g.arc(x, y, c * 0.09, 0, 7); g.fill(); g.globalAlpha = 1; } else { g.fillStyle = '#9a6b41'; g.strokeStyle = C.TINTA; g.lineWidth = Math.max(1, c * 0.05); g.beginPath(); g.roundRect(x - c * 0.36, y - c * 0.27, c * 0.72, c * 0.54, c * 0.2); g.fill(); g.stroke(); g.strokeStyle = '#f3d37a'; g.lineWidth = Math.max(1.4, c * 0.09); g.strokeRect(x - c * 0.45, y - c * 0.45, c * 0.9, c * 0.9); } }
    if (visto('vigia')) for (const q in mar.perto) if (mar.perto[q] && mar.tiros[q] === 'agua') { const [x, y] = em(q); for (const [cor, w] of [[C.TINTA, 0.13], ['#f3d37a', 0.07]]) { g.strokeStyle = cor; g.lineWidth = Math.max(1.2, c * w); for (const a of [0, Math.PI]) { g.beginPath(); g.arc(x, y, c * 0.4, a - 0.55, a + 0.55); g.stroke(); } } }
    for (const q in mar.tiros) if (mar.tiros[q] === 'duvida') duvida(g, ...em(q), c);
  }
  /** selo da habilidade em cada navio do placar: some quando ele afunda */
  function selo(g, b, x, y, u) { if (!K.cfg.poder || F.afundou(b)) return; const id = W.HAB[b.tipo]; if (!K.cfg.dons.includes(id) || !visto(id)) return; pino(g, id, x, y, Math.max(6.5, u * 0.46), W.SEMPRE[id] || !b.usou ? 1 : 0.4); }
  /** jogada guiada da 1ª batalha: a mão aponta a luneta, depois o mar, depois o casco visto */
  function mao() {
    const m = $('#mao'); let p = null; if (guia && !K.ocupado && K.fase === 'luta' && !K.h.pausa && $('#balao').hidden && !K.pega) { if (guia === 1) { const b = $('[data-pod=luneta]'); if (b) { const [x, y] = K.h.meioDe(b); p = innerWidth > innerHeight ? [x + b.offsetWidth / 2 + 6, y - b.offsetHeight / 2, -90] : [x, y - b.offsetHeight - 2, 180]; } } else if (casco) p = K.meioCasa(K.G, ...casco); }
    if (!p) { if (m.dataset.a) { m.setAttribute('hidden', ''); delete m.dataset.a; m.style.zIndex = ''; } return; } m.dataset.a = 1; m.removeAttribute('hidden'); m.style.zIndex = 4; m.style.transformOrigin = '23px 6px'; m.style.transform = `translate(${p[0]}px,${p[1]}px) rotate(${p[2] || 0}deg)`;
  }
  const pop = (id, x, y) => pops.push({ id, x, y, t: 0 });
  function sobre(g, dt, T) { // por cima do mar, a cada quadro
    mao();
    const { G, M, n } = K; for (const [A, i] of [[minha() ? G : M, 0], [minha() ? M : G, 1]]) if (K.nevoa[i]) { g.save(); g.beginPath(); g.rect(A.x, A.y, n * A.c, n * A.c); g.clip(); const l = n * A.c, k = Math.min(1, K.nevoa[i]); for (let j = 0; j < 9; j++) bruma(g, A.x + ((j * 0.37 + T * 0.016 * (1 + j % 3)) % 1.3 - 0.15) * l, A.y + ((j * 0.29) % 1) * l, l * 0.3, 0.5 * k); g.restore(); }
    if (desliza) { const d = desliza; d.t += dt; const f = suave(d.t / 0.8), A = d.A, m = (o) => [A.x + (o.x + (o.h ? d.tam / 2 : 0.5)) * A.c, A.y + (o.y + (o.h ? 0.5 : d.tam / 2)) * A.c], [x0, y0] = m(d.de), [x1, y1] = m(d.para), a0 = d.de.h ? 0 : Math.PI / 2, a1 = d.para.h ? 0 : Math.PI / 2; Navio.desenhar(g, 'm-' + d.tipo, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, a0 + (a1 - a0) * f, A.c, { T: 0 }); }
    for (const l of lentes) { l.t += dt; const f = suave(l.t / 0.5), a = Math.min(1, (1.5 - l.t) * 3); if (a > 0) { g.globalAlpha = a; lente(g, l.x0 + (l.x - l.x0) * f, l.y0 + (l.y - l.y0) * f, l.r); g.globalAlpha = 1; } } lentes = lentes.filter((l) => l.t < 1.5);
    if (arma === 'manobra' && !K.pega) for (const b of K.mares[0].barcos) if (W.intacto(b)) { g.strokeStyle = '#f3d37a'; g.globalAlpha = 0.6 + 0.4 * Math.sin(T * 5); g.lineWidth = 3; g.strokeRect(G.x + b.x * G.c + 1, G.y + b.y * G.c + 1, (b.h ? b.tam : 1) * G.c - 2, (b.h ? 1 : b.tam) * G.c - 2); g.globalAlpha = 1; }
    if (arma === 'remendo') for (const b of K.mares[0].barcos) if (!F.afundou(b)) F.casas(b).forEach(([x, y], i) => { if (b.furos[i]) pino(g, 'remendo', G.x + (x + 0.5) * G.c, G.y + (y + 0.5) * G.c, G.c * (0.32 + 0.05 * Math.sin(T * 5))); });
    for (const [x, y] of alvos) S.marca(g, x, y, C.VERM, 1, 0.35);
    for (const p of pops) { p.t += dt; const a = Math.min(1, p.t * 6, (1.3 - p.t) * 4); if (a > 0) pino(g, p.id, Math.max(24, Math.min(K.W - 24, p.x)), p.y - (p.id === 'vigia' ? 22 : 14) * suave(p.t), (p.id === 'vigia' || p.id === 'paiol' ? 12 : 19) * (1 + 0.35 * Math.max(0, 0.25 - p.t) * 4), a); } pops = pops.filter((p) => p.t < 1.3);
  }
  /** casas que o poder armado alcança, mostradas enquanto o dedo está no mar */
  function mirar(g, m) { const n = K.n, l = K.lados[0]; let v = []; if (arma === 'ricochete') { const mar = K.mares[1]; for (let x = m.x; x < n && v.length < W.pulos(l); x++) if (W.livre(mar, x, m.y)) v.push([x, m.y]); } else if (arma === 'luneta' || arma === 'estilhaco') v = W.area(n, arma, W.nvDe(l, arma), m.x, m.y); for (const c of v) S.marca(g, ...c, COR[arma], 0.9, 0.37); }

  // ---------- barra de poderes e painel do rival
  function barra() {
    const pe = $('#c-pe'); if (!e || K.fase !== 'luta') return; const l = K.lados[0], d = K.lados[1], vez = !K.ocupado, pol = K.cfg.polvora && (vePol || visto('polvora')); pe.innerHTML = (pol ? `<button class="polv" data-pod="polvora" aria-label="${t('polvora')}: ${l.pol}">${svg('paiol')}<b>${l.pol}</b></button>` : '') + l.tem.map((p) => { const cu = W.custo(l, p), ok = W.serve(e, 0, p) && vez; return `<button class="pod ${ok ? 'cheio' : ''} ${arma === p ? 'arma' : ''} ${pol ? '' : 'so'}" data-pod="${p}" style="--c:${COR[p]};--q:${Math.min(1, l.pol / cu)}" aria-label="${t('p_' + p)}, ${Math.min(l.pol, cu)}/${cu}"><i>${svg(p)}</i><b>${arma === p ? t('largar') : t('p_' + p)}</b>${pol ? `<em>${Math.min(l.pol, cu)}/${cu}</em>` : ''}</button>`; }).join('');
    $('#c-dele').innerHTML = d.tem.map((p) => `<i class="dk" style="--c:${COR[p]};--q:${Math.min(1, d.pol / W.custo(d, p))}">${svg(p)}</i>`).join(''); $('#c-dele').hidden = !d.tem.length || !visto('capitao');
  }
  function painel() {
    const d = K.lados[1], dele = visto('capitao') ? d.tem : [], dons = K.mares[0].barcos.filter((b) => K.cfg.dons.includes(W.HAB[b.tipo]) && visto(W.HAB[b.tipo])).map((b) => { const id = W.HAB[b.tipo]; return `<li>${disco(id)}<span><b>${t('b_' + b.tipo)}:</b> ${t('h_' + id)}</span></li>`; }).join('');
    if (!dele.length && !dons) return K.h.explica('x_placar', K.P.x + K.P.w / 2, K.P.y + K.P.h * 0.4, true); K.h.toca('papel');
    K.h.tela('veu', `<div class="papel quadro2">${dele.length ? `<h3>${t('cap' + K.cfg.cap)}</h3><ul>${dele.map((p) => `<li>${disco(p)}<span><b>${t('p_' + p)}:</b> ${t(pd(p, d.niv[p]))}</span></li>`).join('')}</ul>` : ''}${dons ? `<h3>${t('dons')}</h3><ul>${dons}</ul>` : ''}<div class="col"><button class="bt" data-cl="fecha" data-t="voltar"></button></div></div>`);
  }
  function armar(p) {
    const { h } = K; if (K.ocupado || K.fase !== 'luta') return; const b = $(`[data-pod="${p}"]`), [x, y] = h.meioDe(b); if (p === 'polvora') return h.explica('x_polvora', x, y - b.offsetHeight, true); if (arma) { const era = arma; desarmar(); if (guia) guia = 1; if (era === p) return K.frase(guia ? 'g_toque' : 'suaVez2'); }
    if (!W.serve(e, 0, p)) { h.toca('toque', { v: 0.5 }); return h.explica(K.cfg.polvora ? pd(p, nivelMeu(p)) : 'gasta', x, y - b.offsetHeight, true); } h.toca('leme', { v: 0.7 }); Comum.vibrar(12); if (p === 'nevoa') return agir({ t: p });
    arma = p; if (minha()) K.medir(); K.sujar(); barra(); K.frase('u_' + p); if (guia === 1) { guia = 2; casco = F.casas(e.lados[1].mar.barcos[0])[1]; }
  }
  function desarmar() { const m = minha(); arma = null; alvos = []; if (m) K.medir(); K.sujar(); barra(); }
  /** toque numa casa da grade grande, na minha vez */
  function toque(x, y) {
    if (guia === 1) return K.frase('g_toque');
    if (!arma) { if (!W.vale(e, 0, { t: 'tiro', x, y })) { K.h.toca('toque', { v: 0.5 }); return K.frase('jaFoi'); } return agir({ t: 'tiro', x, y }); }
    if (arma === 'manobra') return; if (arma === 'salva') { if (!W.livre(e.lados[1].mar, x, y)) return K.frase('jaFoi'); const i = alvos.findIndex(([a, b]) => a === x && b === y); if (i >= 0) { alvos.splice(i, 1); return; } alvos.push([x, y]); K.h.toca('toque'); if (alvos.length < 2) return K.frase('u_salva2'); return agir({ t: 'salva', alvos: [...alvos] }); }
    const a = { t: arma, x, y }; if (!W.vale(e, 0, a)) { K.h.toca('toque', { v: 0.5 }); return K.frase(arma === 'remendo' ? 'u_remendo' : 'jaFoi'); } agir(a);
  }
  // manobra: arrastar um navio inteiro na minha grade; tocar gira
  const pegavel = (x, y) => arma === 'manobra' && e.lados[0].mar.barcos.find((b) => W.intacto(b) && F.casas(b).some(([a, c]) => a === x && c === y));
  function lugar(b, x, y, d, max = 1.6) { const m = e.lados[0].mar, r = m.barcos.find((q) => q.tipo === b.tipo); let o = null, z = 9; for (const l of W.lugares(m, r)) { const q = Math.hypot(l.x - x, l.y - y); if (l.h === d && q <= max && q < z) { z = q; o = l; } } return o; }
  function soltar(b, o) { if (!o) { K.h.toca('range'); K.sujar(); return K.frase('semLugar'); } agir({ t: 'manobra', b: K.mares[0].barcos.indexOf(b), ...o }); }

  // ---------- a batalha
  function lutar() { const q = K.cfg; e = W.novo(K.mares[0], K.mares[1], q.meus, q.dele, q); arma = null; alvos = []; pops = []; lentes = []; desliza = null; vePol = q.novo?.t !== 'polvora'; guia = q.pod === 0 && !visto('luneta') ? 1 : 0; casco = null; K.ver(W.foto(e)); W.comecar(e, 0); K.ver(W.foto(e)); barra(); abertura(K.token); }
  async function abertura(k) { await espera(0.5); if (k !== K.token || K.ocupado) return; if (guia) return K.frase('g_toque'); await suaVez(k); }
  const nPod = (p) => { const b = $(`[data-pod="${p}"]`), [x, y] = K.h.meioDe(b); return [x, y - b.offsetHeight]; };
  /** no começo da minha vez: mostra o que passou a servir agora, uma coisa só */
  async function suaVez(k) {
    const q = K.cfg; if (q.meus.length > 1 && !visto('dois')) return apresenta('dois', ...nPod(q.meus[1]), false);
    const id = q.polvora && q.meus.find((p) => !visto(p) && W.serve(e, 0, p)); if (id) return apresenta(id, ...nPod(id));
    const b = K.cfg.polvora && visto('polvora') && $('.pod.cheio'); if (b) await K.h.explica('x_cheio', ...nPod(b.dataset.pod));
  }
  async function agir(a) {
    const k = K.token; K.ocupado = true; const livre = W.LISTA[a.t]?.livre, m = minha(); const ev = W.jogar(e, 0, a); arma = null; alvos = []; if (!ev) { K.ocupado = false; if (m) K.medir(); return barra(); } if (guia) { guia = a.t === 'luneta' ? 3 : 0; casco = null; if (!guia) { prog().viu.n_luneta = 1; K.h.guardar(); } } if (m && a.t !== 'manobra') { await espera(0.1); if (k !== K.token) return; } if (m) K.medir(); K.sujar(); barra();
    if (!await mostrar(ev, k)) return; if (e.fim) return K.acabar(e.fim.quem); if (livre) { K.ocupado = false; barra(); await espera(0.7); if (k === K.token && !K.ocupado) K.frase('suaVez2'); return; }
    if (K.cfg.polvora && !visto('polvora')) { vePol = true; barra(); await apresenta('polvora', ...nPod('polvora')); if (k !== K.token) return; } await espera(0.35); if (k !== K.token) return; K.frase('vezDele', () => ({ n: t('cap' + K.cfg.cap) })); await espera(0.45); if (k !== K.token) return;
    if (!await mostrar(W.vez(e, 1, K.cfg.nv ?? K.cfg.cap), k)) return; if (e.fim) return K.acabar(e.fim.quem); await espera(0.35); if (k !== K.token) return; if (!await mostrar(W.comecar(e, 0), k)) return; K.ver(W.foto(e)); K.ocupado = false; barra();
    if (guia === 3) { const s = e.lados[1].mar.sabe, c = Object.keys(s).find((q) => s[q] === 'navio'); if (c) { casco = c.split(',').map(Number); return K.frase('g_atire'); } guia = 0; } await suaVez(k);
  }
  const onde = (quem, x, y) => K.meioCasa(quem === 0 ? K.G : K.M, x, y); // casa do mar em que ESTE lado atira
  async function mostrar(ev, k) {
    for (let i = 0; i < ev.length; i++) {
      const o = ev[i]; if (o.t === 'tiro') { const junto = [o]; if (['estilhaco', 'salva'].includes(o.via)) while (ev[i + 1]?.t === 'tiro' && ev[i + 1].via === o.via) junto.push(ev[++i]); await Promise.all(junto.map((q, j) => tiro(q, j, j ? junto[j - 1] : ev[i - 1], k))); if (k !== K.token) return false; await espera(junto.some((q) => q.r !== 'agua') ? 0.6 : 0.25); }
      else await CENA[o.t]?.(o, k); if (k !== K.token) return false; K.ver(o.foto); barra();
      for (const q of ev.slice(Math.max(0, i - 2), i + 1)) { const id = q.t === 'hab' ? q.hab : q.r === 'couraca' ? 'couraca' : q.r === 'escapou' ? 'escapa' : q.perto && q.quem === 0 ? 'vigia' : q.t === 'poder' && q.quem === 1 ? 'capitao' : null; if (!id || visto(id)) continue; const p = id === 'paiol' ? [K.P.x + K.P.w / 2, K.P.y + K.P.h * 0.5] : id === 'capitao' ? [K.W - 40, 40] : onde(q.t === 'hab' ? 1 - q.quem : q.quem, q.x, q.y); if (id === 'capitao') { prog().viu.n_capitao = 1; barra(); delete prog().viu.n_capitao; const b = $('#c-dele').getBoundingClientRect(); p[0] = b.left + b.width / 2; p[1] = b.bottom; } await apresenta(id, ...p, id !== 'capitao'); if (k !== K.token) return false; } }
    return true;
  }
  const nome = (o) => ({ n: t('cap' + K.cfg.cap), c: o?.x != null ? K.coord(o.x, o.y) : '', b: o?.tipo ? t('b_' + o.tipo) : '' }), q01 = (quem) => (quem === 0 ? 'e_' : 'd_');
  const CENA = {
    async poder(o, k) { // quem usou, qual: medalha sobre o mar de quem usou, com o retrato quando é o capitão
      const { h } = K; h.toca(o.id === 'nevoa' ? 'assobio' : o.id === 'manobra' ? 'vela' : 'sino', { v: 0.7 }); if (o.quem === 0) return; const a = $('#c-aviso'); a.innerHTML = `<img src="${cara(K.cfg.cap)}" alt="">${disco(o.id)}<b>${t('p_' + o.id)}</b>`; a.hidden = false; a.classList.remove('vai'); void a.offsetWidth; a.classList.add('vai'); K.frase('dUsou', () => ({ ...nome(), p: t('p_' + o.id) })); await espera(1.15); a.hidden = true;
    },
    async viu(o) { const A = o.quem === 0 ? K.G : K.M, [x, y] = onde(o.quem, o.x, o.y); lentes.push({ x, y, x0: A.x, y0: A.y + K.n * A.c, r: A.c * (o.casas.length > 4 ? 1.55 : 1.12), t: 0 }); K.h.toca('leme', { v: 0.6 }); await espera(0.55); K.ver(o.foto); const n = o.casas.filter(([a, b]) => o.foto[1 - o.quem].mar.sabe[a + ',' + b] === 'navio').length; K.frase(q01(o.quem) + (n ? 'viu' : 'viu0')); await espera(1.1); },
    async neblina(o) { K.ver(o.foto); K.frase(q01(o.quem) + 'nevoa', () => nome()); await espera(0.9); },
    async remendou(o) { const [x, y] = onde(1 - o.quem, o.x, o.y); pop('remendo', x, y); for (const q of [0, 0.22, 0.44]) K.h.toca('range', { em: q, v: 0.6 }); K.ver(o.foto); K.frase(q01(o.quem) + 'remendou', () => nome(o)); await espera(1.1); },
    async moveu(o) { K.h.toca('vela'); if (o.quem === 0) { await navegar(o); K.ver(o.foto); K.frase('e_moveu'); await espera(0.4); } else { K.ver(o.foto); K.frase('d_moveu', () => nome()); const { G, n } = K; for (let i = 0; i < 4; i++) S.anel(n * (0.2 + 0.2 * i), n * (0.3 + 0.35 * (i % 2)), 1.2); pop('manobra', G.x + n * G.c / 2, G.y + n * G.c / 2); await espera(1.2); } },
    async hab(o) { if (o.hab === 'paiol') { const [x, y] = o.quem === 0 ? [K.P.x + K.P.w - 10, K.P.y + K.P.h * 0.62 + 22] : [K.P.x + K.P.w - 10, K.P.y + 44]; pop('paiol', x, y); K.h.toca('toque', { v: 0.6 }); return espera(0.25); } const [x, y] = onde(1 - o.quem, o.x, o.y); pop(o.hab, x, y); K.frase(q01(o.quem) + 'revide'); K.h.toca('sino', { v: 0.5 }); await espera(0.7); },
    async fim() {},
  };
  async function navegar(o) { const A = K.M, b = K.mares[0].barcos.find((q) => q.tipo === o.tipo); b.some = true; K.sujar(); desliza = { A, tipo: o.tipo, tam: o.tam, de: o.de, para: o.para, t: 0 }; await espera(0.85); desliza = null; b.some = false; K.sujar(); }
  /** uma bala. Na queda o mar passa a mostrar a foto daquele instante */
  async function tiro(o, j, antes, k) {
    const { G, M, h, n } = K, grande = o.quem === 0, A = grande ? G : M, O = grande ? M : G, [px, py] = K.meioCasa(A, o.x, o.y), [dx, dy] = K.noG(px, py), quica = o.via === 'ricochete' && antes?.t === 'tiro', chama = o.via === 'chama', [ox, oy] = quica ? K.noG(...K.meioCasa(A, antes.x, antes.y)) : K.noG(O.x + n * O.c / 2, O.y + n * O.c / 2), f = grande ? 1 : 0.62;
    if (j) await espera(j * 0.16); if (k !== K.token) return;
    if (chama) { for (let i = 0; i < 6; i++) S.sopro(dx, dy, { cor: 2, r: 0.1 * f }); S.estrela(dx, dy, 0.8 * f); pop('fogo', px, py); h.toca('range', { v: 0.7 }); await espera(0.45); } else { if (!grande) K.alvoMini = { x: o.x, y: o.y }; if (!quica) { h.toca(grande ? 'tiro' : 'tiro_longe', { v: 0.8 }); h.toca('assobio', { em: 0.2, v: 0.6 }); S.estrela(ox, oy, 0.6); } Comum.vibrar(12); await new Promise((ok) => S.voos.push({ x0: ox, y0: oy, x1: dx, y1: dy, pico: quica ? 0.3 : 1.2, d: quica ? 0.3 : 0.72, t: 0, fim: ok })); }
    if (k !== K.token) return; K.alvoMini = null; K.ver(o.foto); K.ultimo = { x: o.x, y: o.y, r: o.r === 'agua' ? 'agua' : 'acerto', quem: o.quem }; barra(); const p = q01(o.quem);
    if (o.r === 'agua') { S.respingo(dx, dy, f); h.toca('agua', { v: 0.8 }); if (grande) h.zeraSeq(); K.frase(grande ? (o.perto ? 'e_ouviu' : 'fAgua') : 'dAgua', () => nome(o)); if (o.perto && grande) pop('vigia', px, py); return; }
    if (o.r === 'duvida') { S.respingo(dx, dy, f * 0.6); for (let i = 0; i < 6; i++) S.sopro(dx, dy, { r: 0.16 * f }); h.toca('agua', { tom: 0.7, v: 0.6 }); return K.frase(p + 'duvida', () => nome(o)); }
    if (o.r === 'escapou') { S.respingo(dx, dy, f); h.toca('agua'); h.toca('vela', { em: 0.15 }); pop('escapa', px, py); K.frase(p + 'escapou'); if (!grande) { const novo = K.mares; novo[0].barcos.find((b) => b.tipo === o.tipo).some = true; await navegar(o); } else await espera(0.6); return; }
    if (o.r === 'couraca') { S.estrela(dx, dy, f); h.toca('sino', { tom: 1.6, v: 0.7 }); Comum.vibrar(30); pop('couraca', px, py); K.frase(p + 'couraca'); return espera(0.5); }
    S.estrela(dx, dy, f); S.lascas(dx, dy, grande ? 12 : 7); for (let i = 0; i < 4; i++) S.sopro(dx, dy, { cor: 2, r: 0.09 * f }); S.anel(dx, dy, 0.9 * f); h.toca('acerto', grande ? {} : { tom: 0.85 }); Comum.vibrar(grande ? 40 : 90); if (grande) h.premio();
    if (o.r === 'afundou') { h.toca('afunda', { em: 0.3 }); const b = o.foto[1 - o.quem].mar.barcos.find((q) => q.tipo === o.tipo); for (const c of F.casas(b)) S.anel(...K.noG(...K.meioCasa(A, ...c)), 0.9 * f); } K.frase(o.r === 'afundou' ? (grande ? 'fAfundou' : 'perdeuNavio') : grande ? 'fAcerto' : 'dAcerto', () => nome(o));
  }
  /** prêmio da vitória: o poder da próxima batalha, ou um poder que subiu de nível (antes e agora, em laço) */
  function premio(i) {
    const v = W.CAMPANHA[i + 1]?.novo, her = W.herdados(prog().pod); if (v?.t === 'poder' && !her.includes(v.id)) return `<div class="ganho">${disco(v.id, 'grande')}<b>${t('p_' + v.id)}</b><canvas width="500" height="300" data-demo="${v.id}" data-nv="${W.niveis(i + 1)[v.id]}"></canvas><p>${t(pd(v.id, W.niveis(i + 1)[v.id]))}</p></div>`;
    const p = Object.keys(W.SOBE).find((q) => W.SOBE[q] === i + 1); return p && !her.includes(p) ? `<div class="ganho">${disco(p, 'grande')}<b>${t('subiu', { p: t('p_' + p) })}</b>${W.LISTA[p].n1 ? '' : `<canvas width="500" height="300" data-demo="${p}" data-nv="sobe"></canvas>`}<p>${t('s_' + p)}</p></div>` : '';
  }
  function clique(a, b) { const f = { pega: () => pega(b.dataset.p), partir, fecha: () => { $('#tela').hidden = true; }, pcamp: () => abrir({ ...W.batalha(+b.dataset.n, prog().passo, prog().pod), camp: -1 }) }[a]; if (f) f(); return !!f; }
  function ligar(q) { K = q; $('#c-pe').addEventListener('click', (v) => { const b = v.target.closest('[data-pod]'); if (b) armar(b.dataset.pod); }); $('#c-dele').onclick = () => { if (K.fase === 'luta' && !K.ocupado) painel(); }; }
  function sair() { guia = 0; if (K) mao(); e = null; arma = null; alvos = []; pops = []; lentes = []; desliza = null; $('#c-aviso').hidden = true; $('#c-dele').hidden = true; }
  return { ligar, menu, livre, abrirLivre, abrir, clique, lutar, sair, barra, painel, toque, marcas, selo, sobre, mirar, pegavel, lugar, soltar, premio, demo, disco, get minha() { return minha(); }, get arma() { return arma; }, get e() { return e; }, desarmar, armar };
})();
