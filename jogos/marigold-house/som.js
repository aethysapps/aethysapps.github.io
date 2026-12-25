// All sound of the house, from recordings. Friction follows the hand; notes climb one pentatonic scale; the desk mix plays in every room.
const Som = (() => {
  'use strict';
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), A = Amostras, ult = {}; let atrito = null, laços = {}, onde = 'casa', parado = false, grao = 0, dir0 = 0, vivos = [], efeitos = Comum.ls.ler('mh-efeitos', true), musica = Comum.ls.ler('mh-musica', true), trilha = null;
  /** never the same sound twice in 60 ms, never more than three at once */
  function toca(n, o = {}) { if (!efeitos || Jogo.mudoGeral) return null; const t = performance.now(); if (t - (ult[n] || -999) < 60) return null; vivos = vivos.filter((x) => x > t); if (vivos.length >= 3 && !o.premio) return null; ult[n] = t; vivos.push(t + 170); return A.tocar(n, o); }
  const CAMAS = { tapete: ['f_aspira', 0.5], chao: ['f_escova', 0.5], vidro: ['f_rodo', 0.42], teias: ['f_pena', 0.4],  espatula: ['f_raspa', 0.3], pincel: ['f_pena', 0.3], verniz: ['f_pena', 0.26], esfregao: ['f_escova', 0.4], rodo: ['f_rodo', 0.4], arrasta: ['arrasta', 0.4], arrastaT: ['arrasta', 0.3] };
  // cloth and cotton: each stroke is one short recording, never a hiss that goes on
  const PASSA = { pano: 0.6, algodao: 0.42 };
  /** starts the bed of one tool, silent until the hand moves */
  function esfregar(n) { parar(); if (PASSA[n]) { if (efeitos) atrito = { passa: PASSA[n], t: 0, n, v: 0, prox: 0 }; return; } const c = CAMAS[n]; if (!c || !efeitos) return; atrito = { l: A.laco(c[0], { v: 0 }), c, t: 0, n, v: 0 }; atrito.vigia = setInterval(() => { if (atrito?.l && performance.now() - atrito.t > 80) atrito.l.volume(atrito.n === 'tapete' ? atrito.c[1] * 0.55 : 0, 0.25); }, 50); if (n === 'tapete') atrito.l.volume(c[1] * 0.55, 0.5); }
  function velocidade(vel, ang) { if (!atrito) return; const a = atrito, t = performance.now(); a.v += (lim(vel / 1.7, 0, 1) - a.v) * 0.35; a.t = t; const vira = Math.cos(ang - dir0) < -0.2; if (a.passa) { dir0 = ang; if (a.v > 0.06 && (t > a.prox || (vira && t > a.prox - 190))) { a.prox = t + 430; toca('f_pano', { v: a.passa * (0.45 + 0.55 * a.v), tom: 0.94 + a.v * 0.1, var: 0.07 }); } return; } if (a.n === 'tapete') { a.l.volume(a.c[1] * (0.62 + 0.38 * a.v), 0.25); a.l.tom(0.97 + a.v * 0.05); return; } a.l.volume(a.c[1] * Math.pow(a.v, 0.65), 0.09); a.l.tom(0.9 + a.v * 0.2); if (vira && t - grao > 210 && a.v > 0.15) { if (a.n === 'chao') toca('bolha', { v: 0.16, var: 0.2 }); grao = t; } dir0 = ang; }
  function parar() { if (!atrito) return; clearInterval(atrito.vigia); atrito.l?.parar(atrito.n === 'tapete' ? 0.5 : 0.22); atrito = null; }
  const MAT = { madeira: 'p_madeira', metal: 'p_metal', tecido: 'p_tecido', louca: 'p_louca', folha: 'folha', papel: 'livro', couro: 'p_tecido', vime: 'p_tecido' };
  /** something lands: big things sound lower. nota = place in the scale when a new thing finds its place */
  function por(mat, v = 0.7, alt = 0.4, nota, encaixou) { toca(MAT[mat] || 'p_madeira', { v: 0.75 * v, tom: lim(1.16 - alt * 0.22, 0.74, 1.15), var: 0.05 }); if (nota !== undefined || encaixou) toca('encaixe', { v: encaixou ? 0.5 : 0.36, em: 0.03, passo: (nota ?? 2) % 8, premio: 1 }); }
  // ---- the mix: six recorded loops, each with a volume the player sets at the desk
  const CANAL = { chuva: 0.42, fogo: 0.6, trem: 0.28, passaros: 0.36, agua: 0.34, musica: 0.36 }, ARQ = { agua: 'aquario' };
  function misturar(d = 1) {
    const m = Jogo.d.mix; for (const n in CANAL) { let v = (m[n] || 0) * CANAL[n]; if (onde === 'aquario' && n === 'agua') v = Math.max(v, 0.13); if (onde !== 'mesa' && n !== 'agua') v *= 0.62; if (n === 'passaros' && !(m.chuva > 0)) v = Math.max(v, onde === 'casa' ? 0.12 : 0.06); if (n === 'musica' && !musica) v = 0; if (n !== 'musica' && !efeitos) v = 0; if (parado || Jogo.mudoGeral) v = 0;
      if (v > 0.002) { laços[n] ||= A.laco(ARQ[n] || n, { v: 0 }); laços[n].volume(v, d); } else if (laços[n]) { laços[n].parar(d); delete laços[n]; } }
    const tv = musica && !parado && !Jogo.mudoGeral && !(m.musica > 0) && onde !== 'mesa' ? 0.2 : 0; if (tv) { trilha ||= A.laco('trilha', { v: 0 }); trilha.volume(tv, d * 1.5); } else if (trilha) { trilha.parar(d); trilha = null; }
  }
  function ambiente(n) { onde = n; misturar(1.2); }
  let motorL = null; const motor = (v, tom = 1) => { if (v > 0 && efeitos) { motorL ||= A.laco('motor', { v: 0 }); motorL.volume(v, 0.12); motorL.tom(tom); } else if (motorL) { motorL.parar(0.2); motorL = null; } };
  return {
    iniciar: () => A.carregar(), esfregar, velocidade, parar, por, misturar, ambiente, motor, lugar: () => ambiente('comodo'), toca, get efeitos() { return efeitos; }, get musica() { return musica; }, ligarEfeitos(v) { efeitos = v; Comum.ls.gravar('mh-efeitos', v); parar(); misturar(0.3); }, ligarMusica(v) { musica = v; Comum.ls.gravar('mh-musica', v); misturar(0.3); },
    arrastar: (m) => { esfregar(m === 'tecido' || m === 'vime' ? 'arrastaT' : 'arrasta'); }, bater: (m, v) => toca(MAT[m] || 'p_madeira', { v: 0.5 * v, tom: 0.92, corte: 1800 }), guardar: () => toca('papelao', { v: 0.32 }), girar: (m) => toca(MAT[m] || 'p_madeira', { v: 0.24, tom: 1.08, corte: 2600 }),
    toque: () => toca('toque', { v: 0.32 }), ferramenta: () => toca('pegar', { v: 0.32 }), bolha: () => toca('bolha', { v: 0.2 }), brisa: () => toca('janela', { v: 0.3 }), caixa: () => toca('caixa', { v: 0.5 }),
    folha: () => toca('folha', { v: 0.28, var: 0.12 }), teia: (i = 0) => { toca('pegar', { v: 0.3, corte: 2600 }); toca('encaixe', { v: 0.28, passo: i % 8, em: 0.04 }); }, pagina: () => toca('pagina', { v: 0.36 }), luz: () => toca('interruptor', { v: 0.34 }), pegar: () => toca('pegar', { v: 0.3 }),
    gato: () => { toca('ronrom', { v: 0.5, var: 0.02 }); }, porta: () => toca('porta', { v: 0.3 }),
    pronto: () => toca('limpo', { v: 0.5, var: 0, premio: 1 }), final: () => toca('final', { v: 0.6, var: 0, premio: 1 }),
    pausar() { parado = true; parar(); misturar(0.2); motor(0); }, retomar() { parado = false; misturar(0.6); },
  };
})();
