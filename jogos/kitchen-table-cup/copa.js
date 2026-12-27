// A tabela da copa: um papel preso na parede da cozinha, riscado à mão. Devolve HTML; quem manda é o jogo.js.
const Tabela = (() => {
  'use strict';
  const XS = [47, 133, 227, 313], EU = '#2458b8';
  const torto = (s) => Comum.sorte(s);
  /** risco de caneta: linha com tremidinha */
  function risco(p, s, tremor = 1.3) { const r = torto(s); let d = `M${p[0][0]} ${p[0][1]}`; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], n = 3; for (let k = 1; k <= n; k++) { const q = k / n, m = (k - 0.5) / n, t = () => (r() - 0.5) * tremor * 2; d += ` Q${(x0 + (x1 - x0) * m + t()).toFixed(1)} ${(y0 + (y1 - y0) * m + t()).toFixed(1)} ${(x0 + (x1 - x0) * q + (k < n ? t() : 0)).toFixed(1)} ${(y0 + (y1 - y0) * q + (k < n ? t() : 0)).toFixed(1)}`; } } return d; }
  function volta(x, y, a, b, s) { const r = torto(s); let d = ''; for (let i = 0; i <= 26; i++) { const g = -2.2 + i / 26 * 6.9, k = 1 + (r() - 0.5) * 0.05 + i * 0.0025; d += `${i ? 'L' : 'M'}${(x + Math.cos(g) * a * k).toFixed(1)} ${(y + Math.sin(g) * b * k).toFixed(1)}`; } return d; }
  /** c: Fases.copa(n); rodada: 0 quartas, 1 semi, 2 final, 3 campeão; meus: placares dos meus jogos [[2,1],..]; nova: acabou de ganhar (anima) */
  function desenhar(c, rodada, meus, nova, nome, voce) {
    const R = Fases.RIVAIS, base = (i) => i < 4, X = (i) => XS[i % 4], Y = (i) => (base(i) ? 424 : 62), o = c.outros; let s = '', topo = '';
    const caneta = (d, cor = '#39424a', l = 2.2, cl = '') => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="${cl}"/>`;
    const cara = (i, x, y, t, fora, cl = '') => { const q = c.lugar[i], g = ((i * 37) % 9) - 4; return `<g transform="translate(${x} ${y}) rotate(${g})" class="cara ${fora ? 'fora' : ''} ${cl}">` + (q < 0 ? `<g><circle r="${t / 2}" cy="2" fill="#0003"/><circle r="${t / 2}" fill="#fff6e2"/><circle r="${t / 2 - 4}" fill="${EU}"/><text y="${t * 0.17}" text-anchor="middle" font-family="Shrikhand" font-size="${t * 0.44}" fill="#fff">10</text></g>` : `<rect x="${-t / 2 + 1}" y="${-t / 2 + 3}" width="${t}" height="${t}" fill="#0002"/><rect x="${-t / 2}" y="${-t / 2}" width="${t}" height="${t}" fill="#fffdf5"/><image href="arte/${R[q].id}.webp" x="${-t / 2 + 3}" y="${-t / 2 + 3}" width="${t - 6}" height="${t - 6}" preserveAspectRatio="xMidYMid slice"/>`) + '</g>'; };
    const pl = (x, y, v, cor = '#39424a') => `<text x="${x}" y="${y}" text-anchor="middle" class="pl" fill="${cor}">${v[0]} x ${v[1]}</text>`;
    // jogos: [lugar a, lugar b, quem ganha, placar, y do nó]
    const Q = [[0, 1, 0, meus[0]], [2, 3, 2, o.q1], [4, 5, 5, o.q2], [6, 7, 6, o.q3]], q = rodada >= 1;
    Q.forEach(([a, b, g, v], k) => { const b0 = base(a), y0 = Y(a) + (b0 ? -34 : 52), ym = b0 ? 352 : 152, xm = (X(a) + X(b)) / 2, meu = k === 0; s += caneta(risco([[X(a), y0], [X(a), ym + (b0 ? 14 : -14)], [X(b), ym + (b0 ? 14 : -14)], [X(b), y0]], k + 3)) + caneta(risco([[xm, ym + (b0 ? 14 : -14)], [xm, b0 ? 336 : 168]], k + 20)); if (q) { s += pl(xm, b0 ? ym + 33 : ym - 23, meu ? v : v, meu ? '#c8321f' : undefined); topo += cara(g, xm, b0 ? 316 : 188, 40, rodada >= 2 && k !== 0 && k !== 2, nova && rodada === 1 ? 'chega' : ''); } });
    // semis
    s += caneta(risco([[90, 294], [90, 282], [180, 282]], 41)) + caneta(risco([[270, 294], [270, 282], [180, 282]], 42)) + caneta(risco([[90, 210], [90, 222], [180, 222]], 43)) + caneta(risco([[270, 210], [270, 222], [180, 222]], 44));
    if (rodada >= 2) { s += pl(180, 342, meus[1], '#c8321f') + pl(180, 174, o.s1); topo += cara(0, 118, 252, 40, false, nova && rodada === 2 ? 'chega' : '') + cara(5, 242, 252, 40, rodada >= 3, nova && rodada === 2 ? 'chega' : ''); }
    topo += `<image href="arte/taca.webp" x="153" y="216" width="54" height="72" class="${rodada >= 3 ? 'ganha' : ''}"/>`;
    if (rodada >= 3) s += pl(180, 306, meus[2], '#c8321f');
    let nomes = ''; for (let i = 0; i < 8; i++) { const v = c.lugar[i]; topo = cara(i, X(i), Y(i), 58, i && ((i === 1 && q) || ([3, 4, 7].includes(i) && q) || (i === 2 && rodada >= 2) || (i === 6 && rodada >= 2) || (i === 5 && rodada >= 3))) + topo; nomes += `<text x="${X(i)}" y="${Y(i) + 45}" text-anchor="middle" class="nm">${v < 0 ? voce : nome(R[v])}</text>`; }
    // caneta vermelha: o jogo de agora
    const aqui = rodada === 0 ? volta(90, 428, 84, 47, 5) : rodada === 1 ? volta(180, 316, 134, 34, 6) : rodada === 2 ? volta(180, 252, 100, 34, 7) : ''; if (aqui) topo += caneta(aqui, '#d5341f', 3.4, 'agora');
    return `<svg id="chave" viewBox="0 0 360 488" role="img">${s}${topo}${nomes}</svg>`;
  }
  /** Liga do Prego: a classificação. aqui: índice do próximo rival */
  function pontos(T, meus, nome, t, aqui, segue) {
    const l = Fases.pontos(T, meus), V = Fases.PREGO; return `<table id="pontosliga"><tr><th></th><th></th><th></th><th>${t('jogos')}</th><th>${t('pontos')}</th></tr>${l.map((x, k) => { const eu = x.i < 0; return `<tr class="${eu ? 'eu' : ''} ${segue && x.i === aqui ? 'agora' : ''}"><td>${k + 1}</td><td class="fl">${eu ? '<svg viewBox="-20 -20 40 40"><circle r="18" fill="#fff6e2"/><circle r="14" fill="#2458b8"/><text y="6" text-anchor="middle" font-family="Shrikhand" font-size="16" fill="#fff">10</text></svg>' : Flamula.html(V[x.i])}</td><td class="q">${eu ? t('voce') : nome(V[x.i])}</td><td>${x.j}</td><td><b>${x.p}</b></td></tr>`; }).join('')}</table><p class="regra">${t('regraPrego')}</p>`;
  }
  /** Liga do Pênalti: a escada. d: em que degrau estou (5 = lá em cima) */
  function escada(d, nova, nome, t) {
    const V = Fases.PENAL, X = (i) => 14 + i * 62, Y = (i) => 372 - i * 62; let s = ''; const caneta = (dd, cor, l, cl = '') => `<path d="${dd}" fill="none" stroke="${cor}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" class="${cl}"/>`;
    const p = [[8, 414]]; for (let i = 0; i < 5; i++) p.push([X(i), Y(i) + (i ? 0 : 0)], [X(i) + 62, Y(i)]); p.push([352, Y(4)]); s += caneta(risco([[X(0), 414], ...p.slice(1)], 9, 1), '#39424a', 2.6);
    V.forEach((v, i) => { const x = X(i) + 31, y = Y(i); s += `<g transform="translate(${x - 23} ${y - 60})" class="${i < d ? 'fora' : ''}">${Flamula.svg(v, 46, 54)}</g><text x="${x}" y="${y + 19}" text-anchor="middle" class="nm">${nome(v)}</text>`; if (i < d) s += caneta(`M${x - 15} ${y - 30}l10 12 20 -28`, '#c8321f', 4); });
    const topo = d >= 5; s += `<image href="${Tela.mini('trofeu-penalti', { c1: '#2458b8', c2: '#fff6e2', num: '#fff' }, 7)}" x="${topo ? 56 : 176}" y="${topo ? 16 : 12}" width="${topo ? 142 : 84}" height="${topo ? 142 : 84}" class="${topo ? 'ganha' : ''}"/>`;
    if (!topo) s += caneta(volta(X(d) + 31, Y(d) - 32, 32, 35, 5 + d), '#d5341f', 3.4, 'agora');
    return `<svg id="chave" class="esc" viewBox="0 0 360 420" role="img">${s}</svg><p class="regra">${t('regraPenal')}</p>`;
  }
  return { desenhar, pontos, escada };
})();
