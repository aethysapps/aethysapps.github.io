// Prancha tipográfica: letra capitular sobre um guilhochê gravado, um desenho diferente por verbete.
// Não mostra o assunto de propósito: nada aqui entrega a resposta.
const Ornamento = (() => {
  'use strict';
  const T = '#221d17', R = '#8e1b26';
  const n1 = (x) => x.toFixed(1);
  /** rosácea de linhas finas, como em papel-moeda antigo */
  function rosacea(cx, cy, r, petalas, fundo, voltas) {
    let s = '';
    for (let k = 0; k < voltas; k++) {
      const giro = (k / voltas) * (Math.PI * 2 / petalas); let d = '';
      for (let i = 0; i <= 180; i++) { const a = (i / 180) * Math.PI * 2, q = r * (1 - fundo + fundo * Math.cos(petalas * (a + giro))); d += (i ? 'L' : 'M') + n1(cx + q * Math.cos(a)) + ' ' + n1(cy + q * Math.sin(a)); }
      s += `<path d="${d}Z"/>`;
    }
    return s;
  }
  // arabesco de um lado; o outro é o espelho
  const RAMO = '<path d="M0 0C-22 -2 -34 -20 -54 -18S-80 4 -66 12 -46 2 -54 -4M-30 -11C-40 4 -56 24 -78 22S-98 2 -86 -4M-20 -4C-28 10 -34 16 -46 18"/><path class="c" d="M-54 -18q-8 -12 -20 -10q6 10 20 10ZM-78 22q-6 10 -18 8q4 -9 18 -8ZM-46 18q-3 8 -13 9q2 -9 13 -9Z"/><circle class="c" cx="-54" cy="-4" r="2.4"/><circle class="c" cx="-86" cy="-4" r="2.4"/>';
  const CANTO = '<path d="M0 26V8Q0 0 8 0H26M5 20Q5 5 20 5"/><circle class="c" cx="9" cy="9" r="2.2"/>';
  /** prop = altura/largura do lugar: a moldura cresce para ocupar a página */
  function desenhar(titulo, i, prop = 0.6) {
    const H = Math.round(Math.min(290, Math.max(200, 336 * (prop || 0.6)))), cy = H / 2, k = Math.min(1.22, H / 200);
    const letra = titulo.replace(/^(Os?|As?|The)\s+/i, '').trim()[0].toUpperCase();
    const pet = 6 + (i * 5) % 9, fundo = 0.16 + ((i * 7) % 5) * 0.035;
    const canto = (x, y, sx, sy) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})">${CANTO}</g>`;
    return `<svg viewBox="-8 0 336 ${H}"><style>.o{fill:none;stroke:${T};stroke-width:1.3;stroke-linecap:round}.o .c{fill:${T};stroke:none}</style>
<g class="largo o"><rect x="-4" y="4" width="328" height="${H - 8}" stroke-width="2.2"/><rect x="1" y="9" width="318" height="${H - 18}" stroke-width=".7"/>${canto(6, 14, 1, 1)}${canto(314, 14, -1, 1)}${canto(6, H - 14, 1, -1)}${canto(314, H - 14, -1, -1)}
<g transform="translate(${88 - (k - 1) * 70} ${cy}) scale(.8)">${RAMO.replace(/-98|-96/g, '-92')}</g><g transform="translate(${232 + (k - 1) * 70} ${cy}) scale(-.8 .8)">${RAMO.replace(/-98|-96/g, '-92')}</g></g>
<g transform="translate(160 ${cy}) scale(${k}) translate(-160 -100)"><g class="o" style="stroke-width:.55" opacity=".62">${rosacea(160, 100, 78, pet, fundo, 7)}</g>
<circle cx="160" cy="100" r="43" fill="#ece5d1" stroke="${T}" stroke-width="1.6"/><circle cx="160" cy="100" r="39" fill="none" stroke="${T}" stroke-width=".6"/>
<text x="160" y="122" text-anchor="middle" font-family="Fell, Georgia, serif" font-size="64" fill="${R}">${letra}</text></g></svg>`;
  }
  return { desenhar };
})();
