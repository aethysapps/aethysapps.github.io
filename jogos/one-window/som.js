// A rainy night in an old town: soft rain, one quiet record, the steps of whoever is close. All recorded (sons.js, from sons/lista.json).
const Som = (() => {
  'use strict';
  const A = Amostras, t = (n, o) => A.tocar(n, o); let l = null, ant = {}, musica = Comum.ls.ler('ow.musica', true), ultimo = {};
  const vol = (n, v, d = 1.2) => { if (!l || Math.abs((ant[n] ?? -1) - v) < 0.008) return; ant[n] = v; l[n].volume(v, d); };
  const M = 0.3 /* music comes at -20 dB rms */, C = 0.26; let querM = 0;
  const disco = (k, d = 1.6) => { querM = k; vol('musica', musica ? M * k : 0, d); };
  /** the same sound never twice within 70 ms */
  const uma = (n, o) => { const q = performance.now(); if (q - (ultimo[n] || 0) < 70) return; ultimo[n] = q; t(n, o); };
  function ligar() { if (Comum.audio() && !l) { ant = {}; l = Object.fromEntries(['musica', 'chuva'].map((n) => [n, A.laco(n, { v: 0 })])); } }
  return {
    ligar, get musicaLigada() { return musica; }, trocarMusica() { musica = !musica; Comum.ls.gravar('ow.musica', musica); disco(querM || 1, 0.5); },
    /** every frame. k = rain 0..1, preso = holding the shutter: the record goes quiet, nothing else happens */
    ambiente(k, preso) { ligar(); disco(preso ? 0.25 : 0.8, preso ? 0.4 : 1.6); vol('chuva', C * (0.45 + 0.55 * k) * (preso ? 0.6 : 1), 1.4); },
    /** menus, desk and wall: the rain stays outside */
    sala(k = 1) { disco(k); vol('chuva', C * 0.35); }, calar() { disco(0.35, 0.6); vol('chuva', C * 0.25, 0.6); },
    bilhete() { t('bilhete', { v: 0.55, var: 0.03 }); }, escreve() { uma('escreve', { v: 0.32 }); }, papel() { uma('papel', { v: 0.42 }); }, toque() { uma('toque', { v: 0.36 }); }, dente() { uma('luneta', { v: 0.24, var: 0.03 }); },
    risco() { t('riscar', { v: 0.5 }); }, apaga() { t('apagar', { v: 0.4 }); }, descarta() { t('descartar', { v: 0.5 }); }, obturador() { t('camera', { v: 0.75, var: 0.01 }); },
    sino() { t('sino', { v: 0.42, var: 0 }); t('sino', { v: 0.32, var: 0, em: 1.5 }); }, fosforo() { t('fosforo', { v: 0.3 }); }, queda() { t('luz', { v: 0.42 }); }, volta() { t('luz', { v: 0.3, tom: 1.12 }); },
    passo(v, pan = 0) { uma('passo', { v: 0.34 * v, pan: pan * 0.6, var: 0.07 }); }, poca(v = 1, pan = 0) { uma('poca', { v: 0.26 * v, pan: pan * 0.6 }); },
    marca(ok, i = 0) { ok ? t('confere', { v: 0.5, passo: i }) : t('naoconfere', { v: 0.5 }); }, naoconfere() { t('naoconfere', { v: 0.45 }); }, alfinete() { t('alfinete', { v: 0.45 }); }, lapis() { t('riscar', { v: 0.45 }); }, janela() { t('janela', { v: 0.42 }); },
    ganhou() { t('ganhou', { v: 0.6, var: 0 }); this.sala(1.2); }, perdeu() { t('perdeu', { v: 0.45, var: 0 }); this.sala(0.8); },
  };
})();
