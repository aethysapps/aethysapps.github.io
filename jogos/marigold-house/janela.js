// The window: night town outside, a train on the viaduct, rain, fogged glass you can wipe, drops that
// sit and drops that run. Drops are little lenses that show the view upside down.
'use strict';
function Janela(canvas) {
  const g = canvas.getContext('2d');
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const R = Math.random, entre = (a, b) => a + R() * (b - a);
  let W = 1, H = 1, k = 1, vista = null, borrada = null, nevoa = null, gotas = null, img = null;
  let gn = null, gg = null;
  let riscos = [], correm = [], trem = null, relampago = 0, proxGota = 0, proxNevoa = 0, proxCorre = 1, proxSeca = 0;
  let viaduto = [0.0, 0.6]; // fraction of the picture where the rails run

  let corte = { x: 0, y: 0, l: 1, a: 1 }; // part of the picture shown (cover)
  function refazer() {
    if (!img) return;
    vista = tela(W, H); const v = vista.getContext('2d');
    const esc = Math.max(W / img.width, H / img.height);
    corte = { l: W / esc, a: H / esc, x: (img.width - W / esc) / 2, y: Math.max(0, Math.min(img.height - H / esc, img.height * viaduto[1] - H / esc * 0.68)) };
    v.imageSmoothingQuality = "high"; v.drawImage(img, corte.x, corte.y, corte.l, corte.a, 0, 0, W, H);
    // condensation: a soft, milky version of the view
    const p = tela(Math.max(8, W / 5 | 0), Math.max(8, H / 5 | 0)), pg = p.getContext('2d'); pg.drawImage(vista, 0, 0, p.width, p.height);
    const m = tela(W / 4 | 0 || 1, H / 4 | 0 || 1), mg = m.getContext('2d'); mg.imageSmoothingQuality = 'high'; mg.drawImage(p, 0, 0, m.width, m.height);
    mg.fillStyle = 'rgba(118,140,178,0.14)'; mg.fillRect(0, 0, m.width, m.height);
    borrada = tela(W / 2 | 0 || 1, H / 2 | 0 || 1); const bg = borrada.getContext('2d'); bg.imageSmoothingQuality = 'high'; bg.drawImage(m, 0, 0, borrada.width, borrada.height);
    nevoa = tela(borrada.width, borrada.height); gn = nevoa.getContext('2d'); gn.globalAlpha = 0.24; gn.drawImage(borrada, 0, 0); gn.globalAlpha = 1;
    gotas = tela(W, H); gg = gotas.getContext('2d');
    for (let i = 0; i < W * H / (k * k) / 520; i++) assentar(R() * W, R() * H, (0.9 + R() ** 3 * 3.2) * k);
    riscos = Array.from({ length: Math.min(190, W * H / (k * k) / 620 | 0) }, () => { const perto = R() < 0.3; return { x: R() * (W + H * 0.2), y: R() * H, l: (perto ? entre(16, 30) : entre(7, 15)) * k, v: (perto ? entre(720, 900) : entre(440, 600)) * k, perto }; });
    correm = [];
  }

  /** one drop as a lens, drawn into ctx */
  function lente(ctx, x, y, r, alongada = 1) {
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * alongada, 0, 0, 6.283); ctx.clip();
    ctx.scale(-1, -1); const s = r * 5;
    ctx.drawImage(vista, Math.max(0, Math.min(W - s, x - s / 2)), Math.max(0, Math.min(H - s, y - s / 2)), s, s, -r, -r * alongada, r * 2, r * 2 * alongada);
    ctx.scale(-1, -1);
    ctx.fillStyle = 'rgba(190,210,255,0.10)'; ctx.fillRect(-r, -r * alongada, r * 2, r * 2 * alongada);
    ctx.lineWidth = r * 0.34; ctx.strokeStyle = 'rgba(6,10,22,0.45)'; ctx.beginPath(); ctx.ellipse(0, -r * 0.08, r * 0.98, r * alongada * 0.98, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
    ctx.lineWidth = r * 0.22; ctx.strokeStyle = 'rgba(255,226,180,0.55)'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.84, r * alongada * 0.84, 0, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * alongada * 0.34, Math.max(0.6, r * 0.14), 0, 6.283); ctx.fill();
  }
  function assentar(x, y, r) { if (gg && x > 0 && y > 0) lente(gg, x, y, r, entre(0.92, 1.2)); }
  function apagar(x, y, r, forca = 1) {
    for (const [ctx, e] of [[gn, 0.5], [gg, 1]]) {
      ctx.globalCompositeOperation = 'destination-out';
      const gr = ctx.createRadialGradient(x * e, y * e, 0, x * e, y * e, r * e);
      gr.addColorStop(0, `rgba(0,0,0,${forca})`); gr.addColorStop(0.65, `rgba(0,0,0,${forca * 0.85})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x * e, y * e, r * e, 0, 6.283); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  let ultimoDedo = null;
  return {
    imagem(i, trilho) { img = i; if (trilho) viaduto = trilho; refazer(); },
    tamanho(w, h, dpr) { k = dpr; W = Math.max(2, Math.round(w * dpr)); H = Math.max(2, Math.round(h * dpr)); canvas.width = W; canvas.height = H; refazer(); },
    /** finger wiping the glass, in CSS px relative to the window */
    limpar(x, y, comeco) {
      if (!gn) return;
      x *= k; y *= k; const r = 26 * k;
      const de = comeco || !ultimoDedo ? [x, y] : ultimoDedo, d = Math.hypot(x - de[0], y - de[1]), n = Math.max(1, d / (r * 0.3) | 0);
      for (let i = 1; i <= n; i++) apagar(de[0] + (x - de[0]) * i / n, de[1] + (y - de[1]) * i / n, r, 0.6);
      if (R() < 0.25) assentar(x + entre(-r, r), y + r * entre(0.7, 1.1), entre(1.5, 3) * k);
      ultimoDedo = [x, y];
    },
    trem(dur, dir) { trem = { t: 0, dur, dir }; },
    raio() { relampago = 1; },
    get tremNaJanela() { return trem; },
    quadro(dt, chovendo) {
      if (!vista) return;
      g.drawImage(vista, 0, 0);
      if (relampago > 0) {
        relampago = Math.max(0, relampago - dt * 1.6);
        const f = relampago > 0.82 || (relampago > 0.45 && relampago < 0.66) ? 0.5 : relampago * 0.28;
        g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(130,150,220,${f})`; g.fillRect(0, 0, W, H * 0.6); g.globalCompositeOperation = 'source-over';
      }
      g.drawImage(nevoa, 0, 0, W, H);
      if (trem) {
        g.globalAlpha = 0.92;
        trem.t += dt;
        const p = trem.t / trem.dur;
        if (p >= 1) trem = null;
        else {
          const cv = 17 * k, cl = 38 * k, total = cl * 7, y = (img.height * viaduto[1] - corte.y) / corte.a * H - cv;
          const x0 = trem.dir > 0 ? -total + (W + total) * p : W - (W + total) * p;
          // only along the viaduct: it comes out of the trees and goes back into them
          const xv = (f) => (img.width * f - corte.x) / corte.l * W;
          g.save(); g.beginPath(); g.rect(xv(0.29), 0, xv(0.8) - xv(0.29), H); g.clip();
          for (let i = 0; i < 7; i++) {
            const x = x0 + i * cl; if (x > W || x + cl < 0) continue;
            const maquina = trem.dir > 0 ? i === 6 : i === 0;
            g.fillStyle = '#0c1220'; g.fillRect(x + k, y + (maquina ? 2 * k : 4 * k), cl - 3 * k, cv - (maquina ? 2 * k : 4 * k));
            g.fillStyle = 'rgba(255,205,120,0.95)';
            if (!maquina) for (let j = 0; j < 4; j++) g.fillRect(x + 4 * k + j * 7.4 * k, y + 7 * k, 4.6 * k, 4 * k);
            else { const fx = trem.dir > 0 ? x + cl - 5 * k : x + 2 * k; g.fillRect(fx, y + 7 * k, 3 * k, 4 * k); g.fillStyle = 'rgba(255,220,150,0.18)'; g.beginPath(); g.moveTo(fx + k, y + 9 * k); g.lineTo(fx + trem.dir * 60 * k, y - 2 * k); g.lineTo(fx + trem.dir * 60 * k, y + 22 * k); g.fill(); }
          }
        }
          g.restore();
      }
      g.globalAlpha = 1;
      if (chovendo) {
        for (const perto of [false, true]) {
          g.strokeStyle = perto ? 'rgba(200,220,255,0.34)' : 'rgba(170,195,240,0.2)'; g.lineWidth = (perto ? 1.3 : 0.8) * k; g.beginPath();
          for (const r of riscos) if (r.perto === perto) {
            r.y += r.v * dt; r.x -= r.v * dt * 0.16;
            if (r.y > H) { r.y = -r.l; r.x = R() * (W + H * 0.2); }
            g.moveTo(r.x, r.y); g.lineTo(r.x - r.l * 0.16, r.y + r.l);
          }
          g.stroke();
        }
      }
      // the glass slowly fogs up again and old drops dry
      proxNevoa -= dt; if (proxNevoa <= 0) { proxNevoa = 0.3; gn.globalAlpha = 0.009; gn.drawImage(borrada, 0, 0); gn.globalAlpha = 1; }
      proxSeca -= dt; if (proxSeca <= 0) { proxSeca = chovendo ? 1.2 : 0.6; gg.globalCompositeOperation = 'destination-out'; gg.fillStyle = 'rgba(0,0,0,0.035)'; gg.fillRect(0, 0, W, H); gg.globalCompositeOperation = 'source-over'; }
      if (chovendo) {
        proxGota -= dt;
        while (proxGota <= 0) { proxGota += 0.035; assentar(R() * W, R() * H, (0.8 + R() ** 4 * 4) * k); }
        proxCorre -= dt;
        if (proxCorre <= 0 && correm.length < 7) { proxCorre = entre(0.35, 1.5); correm.push({ x: entre(0.03, 0.97) * W, y: R() * H * 0.6, r: entre(3.6, 6.2) * k, v: 0, para: entre(0.1, 0.9), lado: 0 }); }
      }
      g.drawImage(gotas, 0, 0);
      for (const c of correm) {
        c.para -= dt;
        if (c.para <= 0) { if (c.v < 8) { c.v = entre(40, 190) * k; c.para = entre(0.15, 0.7); c.lado = entre(-0.22, 0.22); } else { c.v = 0; c.para = entre(0.1, 1.1); } }
        if (c.v > 0) {
          const dy = c.v * dt, dx = dy * c.lado + (R() - 0.5) * k;
          apagar(c.x, c.y, c.r * 1.25);
          c.x += dx; c.y += dy;
          if (R() < dy / (13 * k)) { assentar(c.x + entre(-1.5, 1.5) * k, c.y - c.r * 2.1, entre(0.8, 1.7) * k); c.r *= 0.992; }
        }
        lente(g, c.x, c.y, c.r, c.v > 0 ? 1.35 : 1.12);
      }
      correm = correm.filter((c) => c.y < H + 10 && c.r > 2 * k);
    },
  };
}
