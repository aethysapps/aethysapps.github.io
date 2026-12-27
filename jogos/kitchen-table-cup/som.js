// Gravações de objetos e trechos musicais locais.
const Som = (() => {
  'use strict';
  const lim = Motor.lim, ult = {}; let recentes = [], sup = 'formica', borda = 'regua', fundo = null, musica = null, vm = 0, faixa = Comum.ls.ler('ktc.faixa', 1);
  const CHAO = { formica: 'dura', ceramica: 'dura', laje: 'dura', feltro: 'pano', tapete: 'pano', tabua: 'madeira', mogno: 'madeira' }, pan = (x) => (x - 50) / 110, ESCALA = [0, 2, 4, 7, 9, 12];
  /** f em cm/s. No máximo 3 sons juntos e o mesmo nunca duas vezes em 60 ms (o mais forte ganha) */
  function bate(n, f, x = 50, o = {}) {
    const c = Comum.audio(); if (!c || !Amostras.tem(n)) return; const t = c.currentTime, q = lim(f / (o.cheio || 170), 0, 1); if (q < 0.02) return;
    if (t - (ult[n] ?? -9) < 0.06) return; recentes = recentes.filter((r) => t - r < 0.11); if (recentes.length >= 3 && !o.passa) return; ult[n] = t; recentes.push(t);
    Amostras.tocar(n, { v: (o.v || 0.55) * (0.1 + 0.9 * Math.pow(q, 0.8)), tom: (o.tom || 1) * (0.96 + 0.07 * q), pan: pan(x), corte: 900 + Math.pow(q, 0.6) * 9000, var: 0.03 });
  }
  function evento(e) {
    const { tipo, f, x, a, o } = e, peso = (d) => (d?.m ? Math.pow(d.m, -0.22) : 1);
    if (tipo === 'bola') bate('toque', f, x, { v: 0.6, cheio: 200 });
    else if (tipo === 'disco') bate('batida_' + CHAO[sup], f, x, { v: 0.55, tom: peso(e.b) });
    else if (tipo === 'borda') bate(borda === 'toalha' ? 'beirada_mole' : 'beirada', f, x, { v: a.tipo === 'b' ? 0.3 : 0.5, tom: a.tipo === 'b' ? 1.12 : 1 });
    else if (tipo === 'prego') bate(o.mat === 'trave' ? 'trave' : o.mat === 'mola' ? 'mola' : 'prego', f, x, { v: 0.5, tom: o.mat === 'tachinha' ? 0.8 : 1 });
    else if (tipo === 'goleiro') bate('goleiro', f, x, { v: 0.65, cheio: 130 });
    else if (tipo === 'rede') bate('rede', f, x, { v: 0.6, cheio: 80 });
    else if (tipo === 'agua') bate('agua', f, x, { v: 0.4, cheio: 130 });
    else if (tipo === 'quique') bate('quique', f, x, { v: 0.4, cheio: 130 });
  }
  /** soltar: elástico, e o botão raspando no chão */
  const sai = (f, x, bolinha) => { if (bolinha) { Amostras.tocar('soltar', { v: 0.2 + f * 0.3, tom: 0.92 + f * 0.18, pan: pan(x) }); Amostras.tocar('rola_gude', { v: 0.12 + f * 0.3, em: 0.03, pan: pan(x) }); return; } Amostras.tocar('soltar', { v: 0.22 + f * 0.35, tom: 0.92 + f * 0.18, pan: pan(x) }); Amostras.tocar('desliza_' + CHAO[sup], { v: 0.06 + f * 0.24, em: 0.02, pan: pan(x) }); };
  /** degraus macios enquanto o elástico estica */
  const puxa = (f) => { const c = Comum.audio(); if (!c || c.currentTime - (ult.puxar ?? -9) < 0.07) return; ult.puxar = c.currentTime; Amostras.tocar('puxar', { v: 0.1 + f * 0.14, tom: 0.85 + f * 0.5, var: 0.02 }); };
  const nota = (k) => Amostras.tocar('nota', { v: 0.22, passo: 0, tom: Math.pow(2, ESCALA[lim(k, 0, 5)] / 12), em: 0.03 });
  function chao(s, b) { if (sup !== s || !fundo) { fundo?.parar(0.6); fundo = s === 'laje' ? Amostras.laco('chuva', { v: 0.12 }) : null; } sup = s; borda = b; }
  function calar() { fundo?.parar(0.6); fundo = null; }
  function tocarMusica(v) {
    vm = v;
    if (!faixa || !v) { musica?.parar(0.35); musica = null; return; }
    const volume = v * 0.52;
    if (musica) musica.volume(volume);
    else musica = Amostras.laco('musica' + faixa, { v: volume });
  }
  function trocarMusica(n) {
    musica?.parar(0.25);
    musica = null;
    faixa = n;
    Comum.ls.gravar('ktc.faixa', n);
    tocarMusica(vm);
  }
  const um = (n, v = 0.5, o = {}) => Amostras.tocar(n, { v, var: 0.02, ...o });
  return { evento, bate, sai, puxa, nota, chao, calar, um, musica: tocarMusica, trocarMusica, get faixa() { return faixa; } };
})();
