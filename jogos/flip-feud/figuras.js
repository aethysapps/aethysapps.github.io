// Geometric pictures only: icons, card faces, the lettering. Characters are images in img/.
const Fig = (() => {
  'use strict';
  const S = (d, extra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra}>${d}</svg>`;
  const estrela = (n, R, r, cx = 12, cy = 12) => Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r : R; return `${(cx + q * Math.cos(a)).toFixed(2)},${(cy + q * Math.sin(a)).toFixed(2)}`; }).join(' ');
  const L = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  const floco = [0, 60, 120].map((a) => `<g transform="rotate(${a} 12 12)"><path d="M12 2.5v19M9 4.5l3 3 3-3M9 19.5l3-3 3 3"/></g>`).join('');
  const I = {
    golpe: S(`<polygon points="${estrela(8, 11, 5.6)}" fill="currentColor"/>`),
    escudo: S('<path d="M12 2 21 5v7c0 5-4 8.5-9 10.500C7 20.5 3 17 3 12V5z" fill="currentColor"/><path d="M12 5v14" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>'),
    cura: S('<path d="M12 21C5 16 2 12.5 2 8.5 2 5.5 4.3 3.5 7 3.500c2 0 3.9 1.1 5 3 1.1-1.9 3-3 5-3 2.7 0 5 2 5 5 0 4-3 7.5-10 12.500z" fill="currentColor"/>'),
    quatro: S('<g stroke="#fff" stroke-width="1" fill="currentColor"><rect x="8" y="4" width="8" height="13" rx="1.5" transform="rotate(-36 12 22)"/><rect x="8" y="4" width="8" height="13" rx="1.5" transform="rotate(-12 12 22)"/><rect x="8" y="4" width="8" height="13" rx="1.5" transform="rotate(12 12 22)"/><rect x="8" y="4" width="8" height="13" rx="1.5" transform="rotate(36 12 22)"/></g>'),
    espiar: S(`<path d="M1.5 12C5 6.5 8.5 5 12 5s7 1.5 10.5 7C19 17.5 15.5 19 12 19s-7-1.5-10.5-7z" fill="currentColor"/><circle cx="12" cy="12" r="4.6" fill="#fff"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/>`),
    misturar: S(`<g ${L}><path d="M2 7h4c5 0 7 10 12 10h3M2 17h4c5 0 7-10 12-10h3"/><path d="m18.5 4 3 3-3 3M18.5 14l3 3-3 3"/></g>`),
    roubar: S(`<rect x="2.5" y="6" width="9" height="13" rx="1.5" fill="currentColor"/><g ${L}><path d="M14 12.500h7M18 9l3.5 3.500L18 16"/></g>`),
    gelo: S(`<g ${L} stroke-width="2">${floco}</g>`),
    bomba: S(`<circle cx="10.5" cy="14.5" r="7.5" fill="currentColor"/><path d="M15 9c1-3 3-4 5-3" ${L}/><polygon points="${estrela(6, 3.6, 1.6, 20.5, 5)}" fill="#ffc531"/><circle cx="8" cy="12" r="1.7" fill="#fff" opacity=".7"/>`),
    dobro: S('<path d="M3 9v6h4l9 5V4L7 9z" fill="currentColor"/><path d="M19 8.500c1.5 2 1.5 5 0 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
    pausa: S('<path d="M7 5v14M17 5v14" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>'),
    voltar: S(`<path d="M15 4 7 12l8 8" ${L} stroke-width="3.2"/>`), fechar: S(`<path d="m5 5 14 14M19 5 5 19" ${L} stroke-width="3.2"/>`),
    ajustes: S(`<g ${L}><path d="M3 7h9M18 7h3M3 17h3M12 17h9"/><circle cx="15" cy="7" r="3"/><circle cx="9" cy="17" r="3"/></g>`),
    musica: S('<path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="6.2" cy="18" rx="3.6" ry="2.9" fill="currentColor"/><ellipse cx="17.2" cy="16" rx="3.6" ry="2.9" fill="currentColor"/>'),
    ajuda: S(`<path d="M8 8.500C8 5.5 10 4 12.2 4 14.6 4 16.5 5.6 16.5 8c0 3.2-4.3 3.3-4.3 6.5" ${L} stroke-width="3"/><circle cx="12.2" cy="19.5" r="1.9" fill="currentColor"/>`),
    estrela: S(`<polygon points="${estrela(5, 11, 4.8, 12, 12.8)}" fill="currentColor"/>`),
    cadeado: S(`<rect x="4.5" y="10.5" width="15" height="10.5" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" ${L}/>`),
    frente: S(`<rect x="7" y="4.5" width="10" height="15" rx="1.8" ${L} stroke-width="2"/><circle cx="12" cy="1.9" r="1.9" fill="currentColor"/><circle cx="12" cy="22.1" r="1.9" fill="currentColor"/>`),
    lado: S(`<rect x="7" y="2" width="10" height="15" rx="1.8" ${L} stroke-width="2"/><circle cx="8" cy="21" r="2.2" fill="currentColor"/><circle cx="16" cy="21" r="2.2" fill="currentColor"/>`),
    bigode: '<svg viewBox="0 0 60 24" aria-hidden="true"><path d="M30 9C26 1 14 2 11 11 9 16 5 17 1 13c0 8 8 11 15 9 6-1.5 11-5 14-9 3 4 8 7.5 14 9 7 2 15-1 15-9-4 4-8 3-10-2C46 2 34 1 30 9z" fill="#20130f" stroke="#f6e7c4" stroke-width="1.5"/></svg>',
  };
  const poderDe = (id) => Regras.CRIATURAS[id];
  const img = (id) => `<img src="img/${id}.webp" alt="" draggable="false">`;
  /** inner face of a card */
  function frente(id, { falso = false, casa = null, dano, comum = false } = {}) {
    const c = falso || comum ? Regras.semPoder(id) : poderDe(id), poder = c.poder, so = poder === 'golpe'; // common cards are plain paper; a power brings colour, a gold frame and its symbol
    return `<div class="papel ${so ? 'comum' : 'forte p-' + poder}"><div class="raios"></div>${img(id)}${falso ? `<i class="bigode">${I.bigode}</i>` : ''}<b class="dano${casa == null ? '' : ' casa' + casa}">${I.golpe}<span>${dano ?? (falso ? 5 : c.dano)}</span></b>${so ? '' : `<i class="poder">${I[poder]}</i>`}${falso ? '' : `<i class="naipe n-${Regras.naipeDe(id)}">${I[Regras.naipeDe(id)]}</i>`}</div>`;
  }
  const cartaAberta = (id, op) => `<div class="cartao">${frente(id, op)}</div>`;
  /** two-line arched poster lettering with a solid extrusion */
  function titulo() {
    const linha = (txt, y, arco, tam, larg) => {
      const d = `M${200 - larg / 2} ${y} Q200 ${y - arco} ${200 + larg / 2} ${y}`, idp = 'arco' + y;
      const t = (extra, dy) => `<text ${extra} transform="translate(0 ${dy})" font-size="${tam}" text-anchor="middle"><textPath href="#${idp}" startOffset="50%">${txt}</textPath></text>`;
      return `<path id="${idp}" d="${d}" fill="none"/>` + [9, 7, 5, 3].map((q) => t('fill="#3a120f" stroke="#3a120f" stroke-width="12" stroke-linejoin="round"', q)).join('') + t('fill="#3a120f" stroke="#3a120f" stroke-width="12" stroke-linejoin="round"', 0) + t('fill="#fff3cf"', -1.5) + t('fill="#ffc22e"', 1);
    };
    return `<svg class="titulo" viewBox="0 0 400 236" role="img" aria-label="Flip Feud">${linha('FLIP', 112, 34, 112, 330)}${linha('FEUD', 212, 34, 112, 350)}</svg>`;
  }
  return { I, frente, cartaAberta, titulo, img, poderDe };
})();
