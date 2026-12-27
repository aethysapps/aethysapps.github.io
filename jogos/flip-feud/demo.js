// First time a power turns up: a little stage pops out over the card and acts it out, with a label of four words at most. Play goes on.
const Demo = (() => {
  'use strict';
  const { t } = Comum, ic = (n, c = '') => `<i class="ic ${c}">${Fig.I[n]}</i>`, cartas = (n) => '<u></u>'.repeat(n), cara = (r, c = '') => `<img class="${c}" src="img/${r}.webp" alt="">`;
  const PALCO = {
    golpe: (o) => cartas(2) + ic('golpe') + cara(o, 'dir'),
    escudo: (o, e) => cara(e, 'esq') + ic('escudo', 'fixo') + ic('golpe'),
    cura: (o, e) => cara(e, 'esq') + ic('cura') + '<b><s></s></b>',
    quatro: () => cartas(4), misturar: () => cartas(4),
    espiar: () => cartas(4) + ic('espiar'),
    roubar: (o, e) => cara(e, 'esq') + '<u></u>' + cara(o, 'dir'),
    gelo: () => cartas(3) + ic('gelo'), bomba: () => cartas(3) + ic('bomba'),
    dobro: () => ic('golpe') + '<em>×2</em>',
  };
  /** m = {x, y, h} centre and height of the card on screen; eu/outro = portraits of who flipped it and of the other side */
  function mostrar(poder, m, eu, outro, dura = 2600) {
    const d = Luta.el(`<div class="demo d-${poder}"><div class="palco">${PALCO[poder](outro, eu)}</div><strong>${t('l_' + poder)}</strong></div>`), fx = document.getElementById('fx'); fx.querySelectorAll('.demo').forEach((x) => x.remove()); fx.append(d);
    const w = d.offsetWidth, h = d.offsetHeight, cima = m.y - m.h / 2 - h - 8, teto = innerHeight > innerWidth ? (document.querySelector('.lado1')?.getBoundingClientRect().bottom || 30) - 24 : 6, y = cima > teto ? cima : m.y + m.h / 2 + 8; d.style.left = Math.max(8, Math.min(innerWidth - w - 8, m.x - w / 2)) + 'px'; d.style.top = Math.min(innerHeight - h - 6, y) + 'px';
    d.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
    setTimeout(() => { if (d.isConnected) d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).onfinish = () => d.remove(); }, dura);
  }
  return { mostrar };
})();
