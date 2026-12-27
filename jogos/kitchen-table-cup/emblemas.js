// Flâmulas dos times das ligas do Prego e do Pênalti, desenhadas. Se arte.js tiver 'rosto-<id>', a foto entra no lugar.
const Flamula = (() => {
  'use strict';
  // cada emblema cabe em -24..24; a: cor clara, b: cor do time
  const E = {
    serrote: (a, b) => `<path d="M-22 -8L14 -8L22 4L-18 8L-15 4L-12 7.5L-9 3.5L-6 7L-3 3L0 6.5L3 2.5L6 6L9 2L12 5.5L14 1Z" fill="${a}" transform="rotate(-18)"/><path d="M8 -11h13a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-9z M14 -5v5h5v-5z" fill="${a}" stroke="${b}" stroke-width="1.6" fill-rule="evenodd" transform="rotate(-18)"/>`,
    agulha: (a, b) => `<circle r="13" cx="-3" cy="2" fill="${a}"/><circle r="9" cx="-3" cy="2" fill="none" stroke="${b}" stroke-width="1.8"/><circle cx="-6" cy="-1" r="1.9" fill="${b}"/><circle cx="0" cy="-1" r="1.9" fill="${b}"/><circle cx="-6" cy="5" r="1.9" fill="${b}"/><circle cx="0" cy="5" r="1.9" fill="${b}"/><path d="M20 -19L4 18" stroke="${a}" stroke-width="3.4" stroke-linecap="round"/><path d="M19 -17c-10 -6 -26 -4 -30 6" fill="none" stroke="${a}" stroke-width="2"/>`,
    roda: (a, b) => `<circle r="19" fill="none" stroke="${a}" stroke-width="4.4"/>${[...Array(8)].map((_, i) => `<path d="M0 0L${(Math.cos(i * 0.785) * 18).toFixed(1)} ${(Math.sin(i * 0.785) * 18).toFixed(1)}" stroke="${a}" stroke-width="1.8"/>`).join('')}<circle r="5" fill="${a}"/><circle r="1.9" fill="${b}"/>`,
    chaves: (a) => [-1, 1].map((q) => `<g transform="rotate(${q * 38})"><circle cy="-13" r="7" fill="none" stroke="${a}" stroke-width="4"/><path d="M0 -6V20M0 19h${6 * q}M0 12h${5 * q}" stroke="${a}" stroke-width="4" stroke-linecap="round" fill="none"/></g>`).join(''),
    martelo: (a) => `<g transform="rotate(35)"><rect x="-3" y="-10" width="6" height="32" rx="2.6" fill="${a}"/><path d="M-15 -21h22c6 0 9 4 11 10c-5 -2 -8 -2 -12 1h-21z" fill="${a}"/></g>`,
    pipoca: (a, b) => `<path d="M-14 -4H14L10 21H-10Z" fill="${a}"/><path d="M-6 -4L-4 21M6 -4L4 21" stroke="${b}" stroke-width="3"/><g fill="${a}" stroke="${b}" stroke-width="1.4"><circle cx="-10" cy="-8" r="6"/><circle cx="10" cy="-8" r="6"/><circle cx="-4" cy="-15" r="6.4"/><circle cx="6" cy="-15" r="6"/><circle cy="-8" r="6.4"/></g>`,
    volante: (a) => `<circle r="18" fill="none" stroke="${a}" stroke-width="5"/><circle r="6" fill="${a}"/><path d="M-17 -2H17M0 0V17" stroke="${a}" stroke-width="5"/>`,
    esquadro: (a, b) => `<path d="M-19 18V-20L21 18Z M-11 10H4L-11 -4Z" fill="${a}" fill-rule="evenodd"/><path d="M-19 -8h4M-19 0h4M-19 8h4" stroke="${b}" stroke-width="1.8"/>`,
    novelo: (a, b) => `<path d="M-20 -20L16 18M20 -20L-16 18" stroke="${a}" stroke-width="3.4" stroke-linecap="round"/><circle r="14" cy="2" fill="${a}" stroke="${b}" stroke-width="1.6"/><path d="M-12 -2c8 -6 17 -5 24 2M-13 4c8 -6 18 -5 25 2M-10 11c6 -5 13 -5 19 0M-5 -10c-4 8 -4 16 1 24M4 -11c-3 8 -3 17 2 25" fill="none" stroke="${b}" stroke-width="1.7"/>`,
    luva: (a, b) => `<path d="M-13 20V2l-7 -6c-3 -4 2 -9 6 -5l4 4V-15c0 -5 6 -5 6 0v-3c0 -5 7 -5 7 0v3c0 -5 7 -4 7 0v4c1 -4 7 -3 6 2c0 10 -2 14 -5 19v10z" fill="${a}"/><path d="M-13 13H11" stroke="${b}" stroke-width="2.6"/><path d="M-3 -13v10M4 -14v11M11 -11v8" stroke="${b}" stroke-width="1.5"/>`,
  };
  /** flâmula de feltro pendurada num pauzinho */
  function svg(rv, w = 100, h = 118) {
    return `<svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 100 118" class="flamula"><path d="M10 14L50 3L90 14" fill="none" stroke="#6b5a3e" stroke-width="1.8"/><path d="M9 16H91V74L50 114L9 74Z" fill="#0003" transform="translate(2 3)"/><path d="M9 16H91V74L50 114L9 74Z" fill="${rv.c2}"/><path d="M14 21H86V72L50 107L14 72Z" fill="${rv.c1}"/><path d="M17 24H83V70.6L50 103L17 70.6Z" fill="none" stroke="${rv.c2}" stroke-width="1.3" stroke-dasharray="4 3" opacity=".75"/><rect x="4" y="12" width="92" height="6.5" rx="3.2" fill="#b98448"/><g transform="translate(50 54)">${E[rv.brasao](rv.c2, rv.c1)}</g></svg>`;
  }
  const html = (rv) => { const f = window.ARTE?.['rosto-' + (rv.foto || rv.id)]; return f ? `<img src="${f}" alt="">` : svg(rv); };
  return { svg, html };
})();
