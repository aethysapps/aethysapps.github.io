// Pictures that change inside the 3D rooms: the paintings and the water of the fish tank. Plus small drawings used by the object screens.
const Vivos = (() => {
  'use strict';
  const cs = {}, im = {}, tex = {}, nova = Motor.nova;
  const pega = async (n) => { try { return (im[n] ||= await Comum.imagem('arte/' + n + '.webp')); } catch { return null; } };
  const DES = {
    quadro(c, id) {
      const o = OBJ[id].obra, g = c.getContext('2d'), q = Jogo.d.quadros[o] || {}, img = im['q/' + o], w = 384, h = 512; c.width = w; c.height = h; if (img) g.drawImage(img, 0, 0, w, h);
      if (!q.feito) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#8a6a34'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(70,52,28,.34)'; g.fillRect(0, 0, w, h); if (Motor.T.nuvem) { g.globalAlpha = 0.35; g.drawImage(Motor.T.nuvem, 0, 0, w, h); g.globalAlpha = 1; } }
      if (q.foto && !q.feito) { const f = im['f' + o]; if (f?.complete && f.src === q.foto) g.drawImage(f, 0, 0, w, h); else { im['f' + o] = new Image(); im['f' + o].onload = () => atualizar(id); im['f' + o].src = q.foto; } }
    },
    aquario(c) { if (c.width !== 512) { c.width = 512; c.height = 226; } agua(c); },
  };
  function agua(c) { const g = c.getContext('2d'), w = c.width, h = c.height, i = window.Aquario?.mini(); if (i) g.drawImage(i, 0, 0, w, h); else { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#9fcabd'); l.addColorStop(1, '#4d8a82'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = '#d8c79b'; g.fillRect(0, h - 20, w, 20); } }
  function atualizar(id) { const v = OBJ[id]?.vivo; if (!DES[v]) return; DES[v](cs[id] ||= nova(2, 2), id); if (tex[id]) tex[id].needsUpdate = true; }
  function textura(id) { if (!cs[id]) atualizar(id); return tex[id] ||= (() => { const t = new THREE.CanvasTexture(cs[id]); t.encoding = THREE.sRGBEncoding; return t; })(); }
  function aquarioVivo(dt) { if (!cs.aquario || !window.Aquario) return; Aquario.andar(dt); agua(cs.aquario); textura('aquario').needsUpdate = true; }
  const TIPOS = ['pato', 'urso', 'sapo', 'galinha', 'robo', 'foguete', 'estrela', 'rosquinha', 'bola', 'polvo'], CORES = ['vermelho', 'amarelo', 'azul', 'verde', 'rosa'];
  function brinquedo(g, q, x, y, l) { const [a, b] = q.split('.'), i = im.brinquedos; if (i) g.drawImage(i, TIPOS.indexOf(a) * 128, CORES.indexOf(b) * 128, 128, 128, x, y, l, l); }
  /** small wooden hourglass standing at (x, y); cheio = share of sand still on top */
  function ampulheta(g, x, y, h, cheio = 0) { const w = h * 0.5, f = (a, b, c, d, cor) => { g.fillStyle = cor; g.fillRect(a, b, c, d); }; f(x - w / 2, y - h * 0.08, w, h * 0.08, '#7a4526'); f(x - w / 2, y - h, w, h * 0.08, '#8a5030'); f(x - w / 2 + 3, y - h, 4, h, '#9b6238'); f(x + w / 2 - 7, y - h, 4, h, '#5e361f'); g.fillStyle = 'rgba(205,232,240,.6)'; g.beginPath(); g.moveTo(x - w * 0.32, y - h * 0.9); g.bezierCurveTo(x - w * 0.36, y - h * 0.6, x - 2, y - h * 0.56, x - 2, y - h * 0.5); g.bezierCurveTo(x - 2, y - h * 0.44, x - w * 0.36, y - h * 0.4, x - w * 0.32, y - h * 0.1); g.lineTo(x + w * 0.32, y - h * 0.1); g.bezierCurveTo(x + w * 0.36, y - h * 0.4, x + 2, y - h * 0.44, x + 2, y - h * 0.5); g.bezierCurveTo(x + 2, y - h * 0.56, x + w * 0.36, y - h * 0.6, x + w * 0.32, y - h * 0.9); g.fill(); g.fillStyle = '#dca046'; g.beginPath(); g.moveTo(x - w * 0.29, y - h * 0.1); g.quadraticCurveTo(x, y - h * (0.42 - cheio * 0.3), x + w * 0.29, y - h * 0.1); g.fill(); }
  const carregar = () => Promise.all([...Object.keys(OBRAS).map((o) => 'q/' + o), 'd/abajur', 'd/vitrola', 'brinquedos'].map(pega));
  return { atualizar, textura, aquarioVivo, carregar, pega, im, brinquedo, ampulheta, nova };
})();
