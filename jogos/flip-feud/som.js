// Recorded samples only (sons.js, made by ../sons/fazer.py and already mixed to level, so v = 1 is "as mixed").
const Som = (() => {
  'use strict'; const { vibrar, ls } = Comum, recente = {}, soando = [], MUSICAS = ['varanda', 'praia', 'bar'];
  // ff-musica: the song's name, or false for none. Before version 6 it was only true/false
  const guardada = ls.ler('ff-musica', true); let laco = null, qual = guardada === false ? false : MUSICAS.includes(guardada) ? guardada : MUSICAS[0];
  const FORTE = ['par', 'bum', 'golpe', 'venceu', 'perdeu'], vM = () => (document.body.dataset.cena === 'luta' ? 0.22 : 0.3);
  function s(n, passo, em = 0, o = {}) { // never the same sound twice in 60 ms, never more than 3 at once
    const q = performance.now() + em * 1000; if (Math.abs(q - (recente[n] ?? -1e9)) < 60) return; while (soando.length && soando[0] < q) soando.shift(); if (soando.length >= 3 && !FORTE.includes(n)) return;
    recente[n] = q; const f = Amostras.tocar(n, { v: 1, em, var: 0.03, ...(passo != null && { passo }), ...o }); if (f) { soando.push(q + Math.min(700, f.buffer.duration * 1000)); soando.sort((a, b) => a - b); }
  }
  const ligar = () => { if (qual) laco ||= Amostras.laco('musica-' + qual, { v: vM() }); };
  addEventListener('pointerup', ligar, { once: true }); addEventListener('keyup', ligar, { once: true });
  return {
    MUSICAS, get musica() { return qual; }, set musica(v) { if (v === qual && laco) return; qual = v; ls.gravar('ff-musica', v); laco?.parar(0.35); laco = null; if (v && Comum.mudo) Comum.mutar(false); ligar(); }, ambiente() { laco?.volume(vM(), 1); },
    toque() { s('botao'); vibrar(8, 60); },
    pega() { vibrar(8, 70); },
    vira() { s('vira'); },
    assenta() { s('assenta'); vibrar(6, 50); },
    fecha() { s('assenta', null, 0, { v: 0.6 }); },
    nao() { s('nao'); vibrar(18, 60); },
    par(seguidos = 0) { s('par', seguidos); vibrar(18, 120); }, // one step up the scale for each pair in a row
    salto() { s('desliza', null, 0, { v: 0.7 }); },
    golpe(n) { s('golpe', n <= 3 ? 0 : n <= 6 ? 1 : 2); vibrar(24 + n * 6, 220); },
    bloqueio() { s('defende'); vibrar(20, 160); },
    escudo() { s('poder', 0); }, cura() { s('poder', 1); }, quatro() { s('poder', 2); }, dobro() { s('poder', 2); }, espiar() { s('poder', 3); }, armou() { s('poder', 4); },
    desliza() { s('desliza'); }, rouba() { s('desliza', null, 0, { tom: 1.15 }); },
    gelo() { s('gelo'); },
    bum() { s('bum'); vibrar(120, 255); },
    vez(l) { s('vez', l); },
    tique() { s('botao', null, 0, { tom: 1.2, var: 0 }); },
    regra() { s('baralho'); },
    distribui() { s('baralho'); },
    estrela(i) { s('estrela', i); vibrar(26, 180); },
    venceu() { s('venceu'); },
    perdeu() { s('perdeu'); },
  };
})();
