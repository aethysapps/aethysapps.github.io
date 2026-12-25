// Cleaning a painting on the bench: cotton, knife and brush, one at a time.
(window.Telas ||= {}).quadro = (() => {
  'use strict';
  const $ = (s) => document.querySelector(s), { t } = Comum, R = RegQuadro, N = R.FERRAMENTAS, RAIO = [0.165, 0.105, 0.085, 0.15], FORCA = [0.68, 0.78, 0.48, 0.66];
  let pin = null, o = null, obra = '', fase = null, est = null, ferr = 0, passos = [0, 3], fim = [0, 0, 0, 0], brilho = 0, brilhando = false, fimIda = -1, dedo = null, pecas = [], laco = 0, antes = 0, parado = 0, relogio = 0, pede = 0, aberto = false, pronto = false, W = 0, H = 0, k = 1, T = {}, mao = { x: 0, y: 0, a: 0, v: 0 };
  const ef = $('#efeitos'), g = ef.getContext('2d');
  // The bench is a 3D scene drawn by the same renderer as the rooms: real frame, real tools, real shadows. The painting itself is a material of this same scene (Pintura).
  const INC = 0.2; let b3 = null; const pt = new THREE.Vector3();
  function bancada() {
    if (b3) return b3; const M = Mundo, cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 20), mat = (b) => mats[b] ||= M.material(b), mats = {}, por = (n, x, z, ry = 0, e = 1) => { const m = M.modelo(n, mat); m.position.set(x, 0, z); m.rotation.y = ry; m.scale.setScalar(e); m.traverse((q) => { if (q.isMesh && q.userData.mat !== 'vidro') q.castShadow = q.receiveShadow = true; }); cena.add(m); return m; };
    cena.environment = M.cena.environment; cena.background = new THREE.Color(0x24150d); const sol = new THREE.DirectionalLight(0xfff0dc, 2.1); sol.position.set(-1.3, 2.4, -0.9); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -1.3, right: 1.3, top: 1.3, bottom: -1.3, near: 0.3, far: 6 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.004; sol.shadow.radius = 3; cena.add(sol, sol.target, new THREE.HemisphereLight(0xfff4e4, 0x6a4630, 0.35));
    for (let i = 0; i < 9; i++) { const q = new THREE.Mesh(Quartos.bloco(5, 0.06, 0.34, 0.008), M.material('madeira', null, '', { vertexColors: false, color: M.cor(['#8d5a38', '#83512f', '#94613d'][i % 3]) })); q.geometry = q.geometry.clone(); const u = q.geometry.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) * 3 + i * 0.37, u.getY(k) * 0.3 + i * 0.29); q.position.set(0, -0.031, (i - 4) * 0.345); q.receiveShadow = true; cena.add(q); }
    const obraG = new THREE.Group(); cena.add(obraG); obraG.add(por('q_moldura', 0, 0)); pin ||= Pintura(); const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1).rotateX(-Math.PI / 2), pin.material); tela.position.y = 0.012; const som = new THREE.Mesh(tela.geometry, new THREE.ShadowMaterial({ opacity: 0.34 })); som.position.y = 0.0125; som.receiveShadow = true; obraG.add(tela, som);
    const copo = por('q_copo', 0.36, -0.79, 0.4, 1.15), frasco = por('q_frasco', -0.36, -0.79, 0.5, 1.15), pano = por('q_pano', 0.02, -0.8, 0.2, 1.1); if (pano.contato) pano.contato.visible = false; const maos = N.map((n) => { const m = por({ algodao: 'q_algodao', espatula: 'q_espatula', pincel: 'q_pincel' }[n] || 'q_algodao', 0, 0, 0.55); m.visible = false; return m; });
    return (b3 = { cena, cam, maos, obraG, sol, extra: [copo, frasco, pano], inc: 0.62, raio: new THREE.Raycaster(), plano: new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.012) });
  }
  const tela2 = (x, z) => { pt.set(x, 0.012, z).project(b3.cam); return [(pt.x + 1) / 2 * W, (1 - pt.y) / 2 * H]; };
  // A picture wider than tall is kept upright inside (mask, rules, save) and only turned here, on the table
  const mesa = (u, v) => { const a = (u - 0.5) * 0.75, b = v - 0.5; return o?.deitado ? [b, -a] : [a, b]; }, ponto = (u, v) => tela2(...mesa(u, v));
  function mirar(inc) { const c = b3.cam, a = b3.alvo; c.position.set(a.x, Math.cos(inc) * a.d, a.z + Math.sin(inc) * a.d); c.lookAt(a.x, 0, a.z); c.updateMatrixWorld(); }
  function medir() {
    W = innerWidth; H = innerHeight; k = Math.min(devicePixelRatio || 1, 2); ef.width = W * k; ef.height = H * k; bancada(); b3.obraG.rotation.y = o?.deitado ? Math.PI / 2 : 0; b3.cam.aspect = W / H; b3.cam.updateProjectionMatrix(); const deit = W > H, x0 = deit ? 66 : 4, x1 = W - (deit ? 116 : 4), y0 = deit ? 12 : 60, y1 = H - (deit ? 12 : 116); b3.alvo = { x: 0, z: 0, d: 3 };
    for (let n = 0; n < 10; n++) { mirar(INC); let a = 1e9, b = -1e9, c = 1e9, e = -1e9; const [hx, hz] = o?.deitado ? [0.625, 0.5] : [0.5, 0.625]; for (const [x, z] of [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]]) { const [X, Y] = tela2(x, z); a = Math.min(a, X); b = Math.max(b, X); c = Math.min(c, Y); e = Math.max(e, Y); } const q = Math.max((b - a) / (x1 - x0), (e - c) / (y1 - y0)), m = 2 * b3.alvo.d * Math.tan(b3.cam.fov * Math.PI / 360) / H; b3.alvo.x += ((a + b) / 2 - (x0 + x1) / 2) * m; b3.alvo.z += ((c + e) / 2 - (y0 + y1) / 2) * m; b3.alvo.d *= q; }
    const A = ponto(0, 0.5), B = ponto(1, 0.5), C = ponto(0.5, 0), E = ponto(0.5, 1); T = { w: Math.hypot(B[0] - A[0], B[1] - A[1]), h: Math.hypot(E[0] - C[0], E[1] - C[1]) }; mirar(b3.inc);
  }
  /** where the finger is on the painting: 0..1 across and down */
  function uv(x, y) { b3.raio.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / H * 2 }, b3.cam); const p = b3.raio.ray.intersectPlane(b3.plano, pt); return !p ? [9, 9] : o.deitado ? [-p.z / 0.75 + 0.5, p.x + 0.5] : [p.x / 0.75 + 0.5, p.z + 0.5]; }
  function desenhar3(dt) {
    const alvoI = pronto && !brilhando ? 0.42 : INC, d = alvoI - b3.inc; b3.inc += d * Math.min(1, dt * 4); mirar(b3.inc); b3.maos.forEach((m, i) => { m.visible = i === ferr && mao.v > 0.02; if (!m.visible) return; const [u, v] = uv(mao.x, mao.y); const [X, Z] = mesa(u, v); m.position.set(X, 0.018 + (1 - mao.v) * 0.25, Z); m.rotation.set(0, 0.55, -mao.a * 0.8); });
    const R3 = Mundo.ren; R3.toneMappingExposure = 1; R3.shadowMap.needsUpdate = true; R3.render(b3.cena, b3.cam); Mundo.sujarSombra();
  }
  function barra() {
    const b = $('#oBarra'); b.replaceChildren(); if (pronto) { const p = document.createElement('button'); p.className = 'placa'; p.textContent = t(fase ? 'pendurar' : 'mudarLugar'); p.onclick = () => Jogo.fecharVivo(1); b.append(p); return; }
    for (const f of passos) { if (f > ferr) break; const e = document.createElement('button'); e.className = 'item' + (f === ferr ? ' sel' : ' fim') + (f === ferr && f ? ' nova' : ''); e.innerHTML = `<img src="${Comodo.retrato('q_' + (N[f] === 'verniz' ? 'pincel' : N[f]))}" alt=""><span>${t(N[f])}</span><u></u>`; e.onclick = () => Som.ferramenta(); b.append(e); }
    progresso();
  }
  const quanto = (f) => Math.min(1, R.progresso(est, f) / R.META[N[f]]);
  function progresso() { const u = $('#oBarra .sel u'); if (u) u.style.setProperty('--q', quanto(ferr)); }
  function guardar() { if (!est || pronto) return; const q = Jogo.d.quadros[obra] ||= {}; let s = ''; for (let f = 0; f < 4; f++) for (const v of est.limpo[f]) s += String.fromCharCode(48 + Math.round(v * 60)); q.m = s; q.f = ferr; q.foto = pin.foto().toDataURL('image/jpeg', 0.7); delete Vivos.im['f' + obra]; Jogo.guardar(); }
  function voltarMascara(s) { const n = R.GW * R.GH, c = Vivos.nova(R.GW, R.GH), a = c.getContext('2d'), im = a.createImageData(R.GW, R.GH); for (let i = 0; i < n; i++) { for (let f = 0; f < 4; f++) { const v = Math.max(0, ((s.charCodeAt(f * n + i) || 48) - 48) / 60); est.limpo[f][i] = v; if (ferr < 3 ? f < 3 : f === 3) im.data[i * 4 + (f % 3)] = v * 255; } im.data[i * 4 + 3] = 255; } a.putImageData(im, 0, 0); pin.mascara(c); }
  async function abrir(id, f) {
    fase = f; obra = OBJ[id].obra; o = OBRAS[obra]; aberto = true; await new Promise(requestAnimationFrame); medir(); const q = Jogo.d.quadros[obra] || {}, img = Vivos.im['q/' + obra], mapa = R.mapa(o); pin.carregar(img, mapa); est = R.estado(mapa); pronto = !!q.feito; ferr = q.f || 0; passos = R.etapas(o.ferr); fim = [0, 1, 2, 3].map((i) => +(pronto || i < ferr)); fimIda = -1; brilho = 0; brilhando = false; pecas = []; dedo = null; parado = q.m ? 0 : 3; if (!pronto && q.m) voltarMascara(q.m); b3.inc = 0.62;
    barra(); if (!pronto) setTimeout(() => Jogo.dica(t('d_' + N[ferr])), 500); antes = performance.now(); if (!laco) laco = requestAnimationFrame(quadro);
  }
  function fechar() { aberto = false; cancelAnimationFrame(laco); laco = 0; Som.parar(); guardar(); }
  function passar(x0, y0, x1, y1, dt) {
    const raio = RAIO[ferr] * (ferr === 0 && Jogo.d.compras.escova ? 1.32 : 1) * (obra === 'jardim' ? 1.3 : 1), d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / (raio * T.w * 0.28))), pts = []; let novo = 0, onde = 0; const fo = FORCA[ferr] * (ferr === 1 && Jogo.d.compras.espátula ? 1.22 : 1) * Math.min(1, (ferr < 2 ? 0.6 : 0.3) + d / 6);
    for (let i = 1; i <= n; i++) { const [u, v] = uv(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); if (u < -raio || u > 1 + raio || v < -raio || v > 1 + raio) continue; onde++; pts.push([u, v]); novo += R.passar(est, ferr, u, v, raio, fo); }
    pin.carimbar(pts, raio, fo, ferr); if (onde && d > 0.5) Som.velocidade(d / T.w * 768 / dt, Math.atan2(y1 - y0, x1 - x0)); if (novo > 0.05) parado = 0;
    if (ferr === 1 && novo > 0.12) for (let i = 0; i < Math.min(4, 1 + novo * 2); i++) pecas.push({ x: x1 + (Math.random() - 0.5) * 22, y: y1 + (Math.random() - 0.5) * 16, vx: (x1 - x0) * 3 + (Math.random() - 0.5) * 130, vy: -60 - Math.random() * 120, r: 2 + Math.random() * 4.5, a: Math.random() * 6, va: (Math.random() - 0.5) * 14, t: 0, c: Math.random() < 0.5 ? '#c9a565' : '#9a7436' });
    if (quanto(ferr) >= 1) { fimIda = 0; dedo = null; Som.parar(); Som.pronto(); Comum.vibrar([14, 40, 20]); } progresso();
  }
  function seguinte() {
    const prox = passos[passos.indexOf(ferr) + 1]; if (prox !== undefined) { ferr = prox; if (ferr === 3) pin.limpar(); fim = [0, 1, 2, 3].map((i) => +(i < ferr)); mao.v = 0; barra(); Som.ferramenta(); Jogo.dica(t('d_' + N[ferr])); parado = 3; guardar(); return; }
    pronto = true; const q = Jogo.d.quadros[obra] ||= {}; q.feito = true; delete q.m; delete q.foto; Jogo.guardar(); brilhando = true; Som.final(); barra(); if (o.detalhe) Jogo.dica(t('a_' + obra), 6000); Jogo.terminou(fase);
  }
  function quadro(agora) {
    laco = 0; if (!aberto || document.hidden) return; const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora; parado += dt; relogio += dt; pin.secar(dt);
    if (fimIda >= 0) { fimIda += dt / 0.9; fim[ferr] = Math.min(1, fimIda); if (fimIda >= 1) { fimIda = -1; seguinte(); } }
    if (brilhando) { brilho += dt / 1.7; if (brilho >= 1) { brilho = 0; brilhando = false; } }
    let pista = [0, 0, 0]; if (!pronto && !dedo && fimIda < 0 && parado > 3.5) { const s = R.sobra(est, ferr); if (s) pista = [s[0], s[1], 0.02 + ((parado - 3.5) * 0.45 % 0.97)]; } pede += ((!pronto && fimIda < 0 && (parado > 1.6 || ferr === 1 || ferr === 2) ? 1 : 0) - pede) * Math.min(1, dt * 3); { const u = pin.u; u.fim.value.set(...fim); u.brilho.value = brilho; u.pista.value.set(...pista); u.verniz.value = +(ferr === 3 && !pronto); u.pede.value = pede * (dedo ? 0.55 : 1); u.qual.value = ferr; u.t.value = relogio; } desenhar3(dt);
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
    for (let i = pecas.length - 1; i >= 0; i--) { const p = pecas[i]; p.t += dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; if (p.t > 1.4) { pecas.splice(i, 1); continue; } g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.globalAlpha = Math.min(1, 3 - p.t * 2.1); g.beginPath(); g.moveTo(-p.r, -p.r * 0.4); g.lineTo(p.r * 0.6, -p.r * 0.7); g.lineTo(p.r, p.r * 0.5); g.lineTo(-p.r * 0.4, p.r * 0.6); g.fill(); g.fillStyle = '#fff6'; g.fillRect(-p.r * 0.5, -p.r * 0.4, p.r, 1); g.restore(); }
    if (pista[2] && parado < 14) { const f = parado * 2.1; mao.v = Math.min(1, mao.v + dt * 3); const [X, Y] = ponto(pista[0], pista[1]); mao.x += (X + Math.cos(f * 2) * 26 - mao.x) * 0.2; mao.y += (Y + Math.sin(f) * 12 - mao.y) * 0.2; } else if (!dedo) mao.v = Math.max(0, mao.v - dt * 4);
    laco = requestAnimationFrame(quadro);
  }
  const xy = (e) => [e.clientX, e.clientY - (e.pointerType === 'touch' ? 34 : 0)];
  const area = $('#oQuadro');
  area.addEventListener('pointerdown', (e) => { if (!aberto) return; if (pronto) { brilho = 0.001; brilhando = true; return; } if (fimIda >= 0) return; area.setPointerCapture?.(e.pointerId); const [x, y] = xy(e); dedo = { id: e.pointerId, x, y, t: e.timeStamp }; Object.assign(mao, { x, y, a: 0, v: 1 }); Som.esfregar(N[ferr]); passar(x, y, x, y, 16); });
  area.addEventListener('pointermove', (e) => { if (!dedo || dedo.id !== e.pointerId) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { if (!dedo) return; const [x, y] = xy(q), dt = Math.max(4, q.timeStamp - dedo.t), a = dedo; dedo.x0 = a.x; const x0 = a.x, y0 = a.y; a.x = x; a.y = y; a.t = q.timeStamp; mao.a += (Math.max(-0.3, Math.min(0.3, (x - x0) * 0.02)) - mao.a) * 0.25; mao.x = x; mao.y = y; passar(x0, y0, x, y, dt); } });
  const solta = (e) => { if (dedo?.id === e.pointerId) { dedo = null; Som.parar(); guardar(); } }; area.addEventListener('pointerup', solta); area.addEventListener('pointercancel', solta); addEventListener('resize', () => aberto && medir());
  return { abrir, fechar, pausar(v) { if (v) { Som.parar(); guardar(); } else if (aberto && !laco) { antes = performance.now(); laco = requestAnimationFrame(quadro); } }, teste: { get est() { return est; }, limpar() { est.limpo[ferr].fill(1); const [x, y] = ponto(0.5, 0.5); passar(x, y, x + 1, y + 1, 16); }, ponto, retangulo: () => T, get ferr() { return ferr; }, get passos() { return passos; }, pin: () => pin } };
})();
