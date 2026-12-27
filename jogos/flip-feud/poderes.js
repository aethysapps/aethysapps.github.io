// The player's powers on screen: drawn icons, the four suits, little acted-out scenes, medals, the big explanation.
const Poderes = (() => {
  'use strict';
  const { t } = Comum, T = '#2a1512', C = '#f8e8c0', O = '#f3b62c', V = '#d8321f', PO = Regras.PODERES, NAIPES = ['paus', 'copas', 'espadas', 'ouros'];
  const S = (d) => `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="${T}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`, N = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>`;
  const raio = (cx, cy, R, r, n = 8) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r : R; return `${(cx + q * Math.cos(a)).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)}`; }).join(' ');
  Object.assign(Fig.I, {
    paus: N('M12 1.500a4.900 4.900 0 0 1 4.300 7.300 4.900 4.900 0 1 1-2.900 8.500c.2 2.200 1.100 3.900 3 5.200H7.600c1.900-1.300 2.800-3 3-5.200a4.900 4.900 0 1 1-2.900-8.500A4.900 4.900 0 0 1 12 1.500z'),
    copas: N('M12 22C5 16.500 1.500 12.800 1.500 8.400 1.500 5 4 2.700 7 2.700c2.100 0 4 1.200 5 3.200 1-2 2.900-3.200 5-3.200 3 0 5.500 2.300 5.500 5.700C22.500 12.800 19 16.500 12 22z'),
    espadas: N('M12 1.500C17 6.500 22 10 22 14.300a4.700 4.700 0 0 1-8.600 2.700c.2 2.300 1.100 4.100 3 5.500H7.600c1.900-1.400 2.800-3.200 3-5.500A4.700 4.700 0 0 1 2 14.300C2 10 7 6.500 12 1.500z'),
    ouros: N('M12 1 20.500 12 12 23 3.500 12z'),
    bis: S(`<polygon points="${raio(24, 24, 12.500, 6.500)}" fill="${O}"/><path d="M7.500 27A17 17 0 0 1 36 12M40.500 21A17 17 0 0 1 12 36" fill="none" stroke="${T}" stroke-width="8"/><path d="M7.500 27A17 17 0 0 1 36 12M40.500 21A17 17 0 0 1 12 36" fill="none" stroke="${C}" stroke-width="4"/><path d="m32 17.500 9 .5-1-9.500zM16 30.500 7 30l1 9.500z" fill="${C}"/>`),
    lanterna: S(`<path d="M15 15C15 3 33 3 33 15" fill="none" stroke-width="3"/><path d="M14 18h20l3 20H11z" fill="#ffe9a0"/><path d="M24 22c5 5 5 7 4 10a4.300 4.300 0 0 1-8 0c-1-4 3-5 4-10z" fill="${V}"/><path d="M14 13h20l2.500 6h-25zM10 37h28v5H10z" fill="${O}"/><path d="M4 22l4 1.500M3 31h5M44 22l-4 1.500M45 31h-5" stroke="${C}"/>`),
    espelho: S(`<path d="M20.500 32h7v12h-7z" fill="${O}"/><ellipse cx="24" cy="19" rx="15" ry="16.500" fill="${O}"/><ellipse cx="24" cy="19" rx="10.500" ry="12" fill="#cfeaf2"/><path d="m18 22 8-9M22 26l8-9" stroke="#fff" stroke-width="3"/>`),
    rede: S(`<path d="M6 12C10 38 38 38 42 12" fill="${C}"/><path d="M12 14c2 10 5 15 9 17.500M36 14c-2 10-5 15-9 17.500M24 15v17M9 21c10 3 20 3 30 0M14 28c7 2 13 2 20 0" fill="none" stroke-width="1.800"/><path d="M4 12h40" stroke="${T}" stroke-width="7"/><path d="M5 12h38" stroke="${O}" stroke-width="3"/><path d="M6 12v32M42 12v32" stroke-width="5"/>`),
    cadeado: S(`<path d="M14 22v-6a10 10 0 0 1 20 0v6" fill="none" stroke-width="9"/><path d="M14 22v-6a10 10 0 0 1 20 0v6" fill="none" stroke="${C}" stroke-width="4.200"/><rect x="8" y="20" width="32" height="24" rx="4" fill="${O}"/><path d="M24 26a4 4 0 0 1 2 7.500l1.500 5.500h-7l1.500-5.500a4 4 0 0 1 2-7.500z" fill="${T}" stroke="none"/>`),
    varinha: S(`<path d="M8 42 28 20" stroke-width="8"/><path d="M8 42 28 20" stroke="${C}" stroke-width="3.400"/><path d="m22 26.500 6-6.500" stroke="${V}" stroke-width="3.400"/><polygon points="${raio(31, 16, 12, 5, 5)}" fill="${O}"/><path d="M9 11v7M5.500 14.500h7M41 31v6M38 34h6" stroke="${C}"/>`),
    luneta: S(`<path d="M26 28 16 44M27 28l9 16" stroke-width="3"/><g transform="rotate(-28 24 22)"><rect x="4" y="18" width="13" height="8" fill="${C}"/><rect x="15" y="16" width="13" height="12" fill="${V}"/><rect x="27" y="13" width="16" height="18" rx="1.500" fill="${O}"/><path d="M43 13v18" stroke="#cfeaf2" stroke-width="4"/></g>`),
    banana: S(`<path d="M21 6h6l1 9c10 2 16 11 15 24-7-2-11-7-12-14-1 7-3 13-7 18-4-5-6-11-7-18-1 7-5 12-12 14C4 26 10 17 20 15z" fill="#ffd84a"/><path d="M20 15c0 10 1 18 4 28M28 15c2 8 3 9 3 10M20 15c-2 7-3 8-3 10" fill="none" stroke-width="1.800"/><path d="M21 5h6v4h-6z" fill="${T}"/>`),
    embalo: S(`<path d="M10 42 28 21" stroke-width="7.500"/><path d="M10 42 28 21" stroke="${C}" stroke-width="3"/><g transform="rotate(41 31 17)"><rect x="17" y="9" width="28" height="16" rx="2" fill="${V}"/><path d="M22 9v16M40 9v16" stroke="${O}" stroke-width="3"/></g><path d="M5 25C5 15 10 8 17 5M11 26c0-6 2-10 6-13" fill="none" stroke="${C}"/>`),
    pimenta: S(`<path d="M31 12c7 5 6 17-2 24-6 5-15 7-24 5 8-2 12-6 14-13 2-8 5-15 12-16z" fill="${V}"/><path d="M27 15c-4 3-4 8-6 12" fill="none" stroke="#ffb199" stroke-width="2.600"/><path d="M25 13c2-4 8-5 12-1-3 3-8 4-12 1z" fill="#4c9a45"/><path d="M31 10c0-3 2-6 6-6" fill="none" stroke-width="3.400"/><path d="M41 27c4 4 4 7 3 10a4 4 0 0 1-7 0c-1-4 3-6 4-10z" fill="${O}"/>`),
    armadura: S(`<path d="M12 7l7 3c2 4 8 4 10 0l7-3 7 8-6 6 1 14c-4 5-9 7-14 7s-10-2-14-7l1-14-6-6z" fill="#b9cbd3"/><path d="M24 14v28M12 34c8 4 16 4 24 0" fill="none"/><path d="M24 19c6 0 9 3 9 6s-4 5-9 5-9-2-9-5 3-6 9-6z" fill="${O}"/><circle cx="24" cy="24.500" r="2" fill="${T}"/>`),
    polvora: S(`<path d="M11 16h26c4 8 4 17 0 26H11c-4-9-4-18 0-26z" fill="#b5713a"/><path d="M18 16c-2 9-2 17 0 26M30 16c2 9 2 17 0 26" fill="none" stroke-width="1.800"/><path d="M9.500 21h29M9.500 37h29" stroke="${O}" stroke-width="4"/><path d="M24 15c0-6 4-9 10-8" fill="none"/><polygon points="${raio(37, 8, 7.500, 3.200, 6)}" fill="${O}"/>`),
  });
  const I = Fig.I, tipo = (id) => PO[id].tipo, nai = (n) => `<i class="nai n-${n}">${I[n]}</i>`;
  /** text with [paus] and friends turned into the drawn suit */
  const rico = (s) => s.replace(/\[(\w+)\]/g, (_, n) => nai(n));
  const med = (id, classe = '') => `<span class="med n-${PO[id].naipe} ${classe}">${I[id]}</span>`;
  const frase = (id, nome) => rico(nome ? t('r_' + id, { n: nome }) : t('w_' + id));

  // ---------- acted-out scenes: same little stage as the monsters' powers
  const u = (n) => '<u></u>'.repeat(n), ic = (n, c = '') => `<i class="ic ${c}">${I[n]}</i>`, cara = (r, c) => `<img class="${c}" src="img/${r}.webp" alt="">`, duo = (n) => `<span class="duo"><i>${nai(n)}</i><i>${nai(n)}</i></span>`;
  const CENA = {
    bis: (e, o) => `<u class="fig">${Fig.img('boxe')}</u>` + ic('golpe') + ic('golpe', 'dois') + cara(o, 'dir'),
    lanterna: () => u(4) + ic('lanterna'), cadeado: () => u(4) + ic('cadeado') + ic('cadeado', 'dois') + ic('cadeado', 'tres'),
    espelho: (e, o) => cara(e, 'esq') + ic('espelho', 'fixo') + ic('golpe') + cara(o, 'dir'),
    rede: (e) => cara(e, 'cai') + ic('rede'), varinha: () => `<u class="fig">${Fig.img('sapo')}</u>` + u(2) + `<u class="acha">${Fig.img('sapo')}</u>` + ic('varinha'),
    luneta: () => duo('ouros') + '<u></u><u></u>' + ic('luneta'), banana: (e, o) => duo('espadas') + cara(o, 'dir') + ic('banana'),
    embalo: () => duo('paus') + ic('golpe') + '<em>+2</em>', pimenta: (e, o) => duo('paus') + cara(o, 'dir') + ic('pimenta') + '<em>−1</em>',
    armadura: () => duo('copas') + ic('escudo') + '<em>+2</em>', polvora: () => duo('espadas') + '<u></u>' + ic('bomba'),
  };
  const cena = (id, { eu = 'jog1', outro = 'r1', classe = '' } = {}) => `<div class="demo-p pd-${id} ${classe}"><div class="palco">${CENA[id](eu, outro)}</div></div>`;

  /** counter that ties a power to the troupe: five little suits, lit for each card that feeds it */
  const conta = (id, equipe) => equipe.filter((b) => Regras.naipeDe(b) === PO[id].naipe).length;
  const luzes = (id, equipe) => { const n = conta(id, equipe); return `<span class="luzes n-${PO[id].naipe}">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < n ? 'sim' : ''}">${I[PO[id].naipe]}</i>`).join('')}</span>`; };
  const comoLiga = (id) => rico(tipo(id) === 'A' ? t('enche', { x: `[${PO[id].naipe}]` }) : t('sempre'));
  /** the big page about one power. dono = rival's name when it is theirs */
  function explica(id, { dono, equipe, extra = '', eu, outro } = {}) {
    return Zoom.pagina(`<div class="sobre">${med(id, 'gg')}<h2>${t('n_' + id)}</h2>${dono ? `<small>${t('poderDe', { n: dono })}</small>` : ''}${cena(id, dono ? { eu: outro, outro: 'jog1', classe: 'gran' } : { eu, outro, classe: 'gran' })}<p>${frase(id, dono)}</p>${dono && tipo(id) === 'P' ? '' : `<p class="liga">${dono ? rico(t('encheR', { x: `[${PO[id].naipe}]`, n: dono })) : comoLiga(id)}</p>`}${equipe ? `<p class="soma">${luzes(id, equipe)}<span>${t('ativam', { n: conta(id, equipe) })}</span></p>` : ''}${extra}</div>`);
  }
  // hold a medal anywhere to read about it
  return { NAIPES, med, nai, rico, frase, cena, luzes, conta, explica, comoLiga, tipo, PO };
})();
