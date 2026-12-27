// The big card: opens only when a face-up card is held.
const Zoom = (() => {
  'use strict';
  const { t } = Comum, z = document.createElement('div'); z.id = 'zoom'; z.hidden = true; document.body.append(z);
  let resolver = null, estava = false, timer = 0, comeu = false, ini = null;
  const descr = (id, comum) => { const c = comum ? Regras.semPoder(id) : Regras.CRIATURAS[id]; return t('p_' + c.poder, { n: c.n }); };
  // which of the powers carried right now this card feeds
  function ativa(id) { if (!document.body.dataset.naipes) return ''; const n = Regras.naipeDe(id), ps = (Telas.levando || []).filter((p) => Regras.PODERES[p].naipe === n); return ps.length ? `<p class="soma">${Poderes.nai(n)}<span>${t('ativaN', { n: ps.map((p) => t('n_' + p)).join(', ') })}</span></p>` : ''; }
  /** any page in the same dark frame; the fight waits behind it */
  function pagina(html) { fechar(); estava = !!Luta.ativa?.parado; Luta.parado = true; z.className = ''; z.innerHTML = `<div class="grandao">${html}<button class="chapa">${t('fechar')}</button></div>`; z.hidden = false; return new Promise((ok) => { resolver = ok; }); }
  function abrir(id, { falso = false, comum = false } = {}) {
    fechar(); const c = comum ? Regras.semPoder(id) : Regras.CRIATURAS[id], a = Luta.ativa;
    estava = !!a?.parado; Luta.parado = true;
    z.className = a?.op.frente && a.e.vez === 1 ? 'gira' : '';
    z.innerHTML = `<div class="grandao"><div class="cartao">${Fig.frente(id, { falso, comum })}</div><div class="legenda"><b>${falso ? t('falsa') : t('b_' + id)}</b><p>${falso ? t('dfalsa') : descr(id, comum)}</p><p class="quanto">${t('dano', { n: falso ? 5 : c.dano })}</p>${falso ? '' : ativa(id)}</div><button class="chapa">${t('fechar')}</button></div>`;
    z.hidden = false;
    if (!Comum.calmo()) z.querySelector('.cartao').animate([{ transform: 'scale(.3) rotate(-14deg)', opacity: 0 }, { transform: 'scale(1.04) rotate(2deg)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
    return new Promise((ok) => { resolver = ok; });
  }
  function fechar() { if (z.hidden) return false; z.hidden = true; z.innerHTML = ''; Luta.parado = estava; const r = resolver; resolver = null; r?.(); return true; }
  z.addEventListener('click', () => { Som.toque(); fechar(); });
  // hold anything that carries data-bicho; the click that follows is swallowed
  const largar = () => clearTimeout(timer);
  addEventListener('pointerdown', (e) => { comeu = false; largar(); const d = e.target.closest?.('[data-bicho]'); if (!d) return; ini = [e.clientX, e.clientY]; timer = setTimeout(() => { if (!d.isConnected || !d.dataset.bicho) return; comeu = true; Comum.vibrar(10, 80); abrir(d.dataset.bicho, { falso: !!d.dataset.falso, comum: !!d.querySelector('.papel.comum') }); }, 320); }, true);
  addEventListener('pointermove', (e) => { if (ini && Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) > 12) largar(); }, true);
  addEventListener('pointerup', largar, true); addEventListener('pointercancel', largar, true);
  addEventListener('click', (e) => { if (comeu) { comeu = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  return { abrir, pagina, fechar, descr, get aberto() { return !z.hidden; } };
})();
