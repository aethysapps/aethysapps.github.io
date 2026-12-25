// The jar on the potting bench: pebbles, soil, moss, plants and water, one step at a time; afterwards it grows on real time.
// It is a real 3D scene drawn by the renderer of the house (like the painting bench): turned glass, stones and soil you see through it.
window.Terrario = (() => {
  'use strict';
  const $ = (s) => document.querySelector(s), { t } = Comum, R = PoteRegras, d = Jogo.d, area = $('#oTerrario'), lim = (v, a, b) => Math.max(a, Math.min(b, v)), QUER = 0.15, PEDRA = 0.05, PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), cor = Jarro.cor;
  const MUSGO = ['musgo-almofada', 'musgo-pluma', 'musgo-estrela'], PLANTA = ['samambaia', 'fitonia', 'pilea', 'hera', 'violeta', 'begonia', 'palmeira', 'cogumelos'], EXTRA = ['rocha', 'tronco', 'lanterna', 'sapo', 'caracol'], DICA = ['d_pedra', 'd_terra', 'd_musgo', 'd_mudas', 'd_borrifar'];
  // the jar in its own metres: floor of the inside, top of the pebbles, shoulder, mouth
  const PISO = 0.045, SEIXO = 0.15, OMBRO = 0.66, BOCA = 0.9, GOLA = 0.2, RI = 0.335;
  // four jars after the four painted ones (arte/j): width of the neck, where the shoulder starts, how round the belly is, colour of the glass
  const JARROS = { luna: { g: 1.16, o: 0.02, b: 0, tom: '#e4f2ee' }, terra: { g: 1.04, o: -0.05, b: 0.012, tom: '#dcebcf' }, sol: { g: 0.9, o: -0.02, b: 0.004, tom: '#eef3e6' }, astra: { g: 1, o: 0, b: -0.004, tom: '#f3eed2' } };
  /** height moves the shoulder; radius above it blends into the new neck */
  const forma = (l, k) => l.map(([r, y]) => { const f = lim((y - 0.6) / 0.22, 0, 1), s = f * f * (3 - 2 * f), m = y > 0.55 && y < 0.8 ? Math.sin((y - 0.55) / 0.25 * Math.PI) : 0; return [r * (1 + (k.g - 1) * s) + k.b * Math.sin(lim(y / 0.66, 0, 1) * Math.PI) * (r > 0.3 ? 1 : 0), y + k.o * m]; });
  const FORA = [[0, 0], [0.24, 0], [0.3, 0.012], [0.338, 0.045], [0.352, 0.1], [0.352, 0.2], [0.353, 0.4], [0.352, 0.58], [0.344, 0.66], [0.316, 0.73], [0.268, 0.785], [0.232, 0.82], [0.222, 0.845], [0.226, 0.862], [0.243, 0.872], [0.25, 0.888], [0.246, 0.904], [0.23, 0.912], [0.213, 0.908]], DENTRO = [[0, PISO], [0.26, PISO], [0.31, 0.062], [0.334, 0.1], [0.337, 0.2], [0.338, 0.4], [0.337, 0.58], [0.329, 0.655], [0.302, 0.72], [0.255, 0.772], [0.218, 0.81], [0.206, 0.845], [0.206, 0.88], [0.213, 0.908]];
  const raio = (y) => (y > 0.12 ? RI - 0.004 : RI - 0.004 - 0.07 * Math.pow((0.12 - Math.max(PISO, y)) / 0.075, 2));
  let s = null, p = null, W = 0, H = 0, sujo = true, aberto = false, laco = 0, antes = 0, tempo = 0, fase = null, passo = 0, graos = [], bruma = [], despeja = null, arr = null, vis = new Map(), nevoa = 0, somT = 0, assenta = 0, rolha = 1, tampa = 0, espera = 0; const pt = V(0, 0, 0), M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), E3 = new THREE.Euler();
  function padrao() { const q = R.novoPote(); q.pedra.fill(PEDRA); q.terra.fill(QUER); for (const [esp, x, z, idade] of [['palmeira', 0.66, 0.2, 6], ['samambaia', 0.3, 0.3, 6], ['fitonia', 0.62, 0.8, 5], ['violeta', 0.9, 0.55, 4], ['musgo-almofada', 0.36, 0.92, 6], ['musgo-pluma', 0.08, 0.7, 5], ['rocha', 0.8, 0.95, 0]]) q.itens.push({ esp, x, z, idade, saude: 1, n: (x * 7.3) % 1 }); q.umidade = 70; return q; }
  function pote() { if (d.pote === 'pronto') d.pote = padrao(); d.pote ||= R.novoPote(); d.pote.quando ||= Date.now(); return d.pote; }
  /** real time goes by slowly in here: a jar asks for water about once a week and never gets worse than thirsty */
  function crescer() { const q = pote(), dias = lim((Date.now() - q.quando) / 864e5, 0, 20); if (dias > 0.0005) { const u = q.umidade; R.passar(q, dias); q.umidade = lim(u - dias * 5, 30, 100); q.quando = Date.now(); for (const i of q.itens) i.saude = Math.max(0.7, i.saude); q.mofo = 0; } return q; }

  // ================= the scene, built once
  function montar() {
    if (s) return s; const M = Mundo, cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.1, 20), por = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); cena.add(o); return o; };
    cena.environment = M.cena.environment; const sol = new THREE.DirectionalLight(0xffefd2, 2.3); sol.position.set(-1.5, 2.3, 1.3); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -0.8, right: 0.8, top: 0.9, bottom: -0.6, near: 0.5, far: 6 }); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.004; sol.shadow.radius = 4; const tras = new THREE.DirectionalLight(0xdff0d0, 0.7); tras.position.set(1.2, 1.4, -1.5); cena.add(sol, sol.target, tras, new THREE.HemisphereLight(0xf4f6e4, 0x6a4a30, 0.4));
    for (let i = -4; i < 6; i++) { const q = por(Quartos.bloco(6, 0.06, 0.3, 0.008).clone(), M.material('madeira', null, '', { vertexColors: false, color: cor(['#c79a70', '#bd9066', '#cfa47c'][(i + 6) % 3]) }), 0, -0.031, 0.75 - i * 0.304), u = q.geometry.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) * 3 + i * 0.37, u.getY(k) * 0.3 + i * 0.29); q.receiveShadow = true; }
    // the garden room behind, far out of focus
    const c = Motor.nova(512, 512), g = c.getContext('2d'), im = Motor.img('estufa'); g.fillStyle = '#b9c7ae'; g.fillRect(0, 0, 512, 512); if (im) { g.filter = 'blur(9px)'; const e = 560 / Math.min(im.width, im.height * 0.66); g.drawImage(im, 256 - im.width * e / 2, -20, im.width * e, im.height * e); g.filter = 'none'; } g.fillStyle = 'rgba(226,232,206,.3)'; g.fillRect(0, 0, 512, 512); const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; const fundo = por(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), 0, 0, -2.4);
    // light through the glass falls on the table; a soft dark ring keeps the jar on it
    const mancha = (f) => { const c = Motor.nova(128, 128), g = c.getContext('2d'), l = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [a, k] of f) l.addColorStop(a, k); g.fillStyle = l; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }, chao = (tx, w, h, x, z, m = {}) => { const o = por(new THREE.PlaneGeometry(w, h).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false, ...m }), x, 0.002, z); return o; };
    chao(mancha([[0, 'rgba(40,22,10,.75)'], [0.62, 'rgba(40,22,10,.6)'], [0.8, 'rgba(40,22,10,.18)'], [1, 'rgba(40,22,10,0)']]), 0.92, 0.92, 0.01, 0); chao(mancha([[0, 'rgba(255,240,200,.55)'], [0.45, 'rgba(255,236,190,.2)'], [1, 'rgba(255,230,180,0)']]), 0.75, 0.34, 0.52, -0.2, { blending: THREE.AdditiveBlending }).position.y = 0.003;
    // glass: outside and inside skins, far half first
    const vid = [], gf = null, gd = null; [[gf, THREE.BackSide, 1], [gd, THREE.BackSide, 2], [gd, THREE.FrontSide, 6], [gf, THREE.FrontSide, 7]].forEach(([, l, o], i) => { const m = Jarro.vidro(l); if (i === 2) m.uniforms.forca.value = 0.45; const v = por(new THREE.BufferGeometry(), m); v.renderOrder = o; m.malha = v; vid.push(m); });
    // pebbles: rows against the glass, then the ones on top; each has its seat and arrives in this order
    const r = Comum.sorte(9), lug = []; for (const [y, k] of [[0.062, 0.05], [0.09, 0.047], [0.117, 0.047], [0.14, 0.046]]) { const rr = raio(y) - 0.021, n = Math.floor(2 * PI * rr / k), l = []; for (let i = 0; i < n; i++) { const a = (i + (y * 300 % 1) + (r() - 0.5) * 0.3) / n * 2 * PI; l.push([Math.cos(a) * rr, y + (r() - 0.5) * 0.009, Math.sin(a) * rr]); } for (let i = 0; i < 16; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * 0.27; l.push([Math.cos(a) * q, y, Math.sin(a) * q]); } l.sort(() => r() - 0.5); lug.push(...l); } for (let i = 0; i < 70; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 70) * 0.285; lug.push([Math.cos(a) * q, 0.142 + r() * 0.008, Math.sin(a) * q]); }
    const bm = new Jarro.Malha(3); bm.poe().bola(1, '#ffffff', { tosco: 0.13, det: 2, y: 0.74, c2: '#cfc6bb' }); const seixos = new THREE.InstancedMesh(bm.geo(), M.material('globo'), lug.length); seixos.castShadow = seixos.receiveShadow = true; seixos.frustumCulled = false; const CS = ['#c9bfae', '#a7a59f', '#8d8f90', '#d8c6a4', '#b98566', '#a96a4d', '#e2dacb', '#96836f']; const pd = lug.map((q, i) => { seixos.setColorAt(i, cor(CS[r() * 8 | 0]).multiplyScalar(0.75 + r() * 0.35)); return { q, e: 0.0205 + r() * 0.0075, a: [r() * 0.7 - 0.35, r() * 6.3, r() * 0.7 - 0.35], y: 0, vy: 0, t: 0 }; }); cena.add(seixos);
    const gm = new Jarro.Malha(8); gm.poe().bola(1, '#6b4529', { tosco: 0.25, det: 1, c2: '#3d2614' }); const grao = new THREE.InstancedMesh(gm.geo(), M.material('barro'), 200); grao.frustumCulled = false; grao.castShadow = true; cena.add(grao);
    // soil: a disc of rings that follows the heights of the rules, and a skirt against the glass
    const AN = 16, LA = 56, SK = 5, solo = new THREE.BufferGeometry(), nv = 1 + AN * LA + SK * LA, idx = []; for (let j = 0; j < LA; j++) { const l = (j + 1) % LA; idx.push(0, 1 + l, 1 + j); for (let i = 0; i < AN + SK - 1; i++) { const a = 1 + i * LA; idx.push(a + j, a + l, a + LA + l, a + j, a + LA + l, a + LA + j); } } solo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(nv * 3), 3)); solo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(nv * 3), 3)); solo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(nv * 2), 2)); solo.setIndex(idx); const terra = por(solo, M.material('barro')); terra.receiveShadow = terra.castShadow = true; terra.frustumCulled = false;
    // crumbs, small roots of light perlite: what makes soil look like soil against the glass
    const mig = new THREE.InstancedMesh(gm.geo(), M.material('barro', null, '', { vertexColors: false }), 230); mig.frustumCulled = false; mig.receiveShadow = true; for (let i = 0; i < 230; i++) mig.setColorAt(i, cor(['#5a3a22', '#7a5534', '#3a2416', '#8b6844', '#cdbfa6'][i % 13 ? r() * 4 | 0 : 4])); cena.add(mig);
    // cork
    const rm = new Jarro.Malha(4); rm.poe().torno([[0, 0], [0.19, 0], [0.198, 0.008], [0.214, 0.112], [0.208, 0.122], [0, 0.123]], '#c98f58', 48); for (let i = 0; i < rm.c.length; i++) rm.c[i] *= 0.95; const pin = Quartos.tela(256, 256, (c) => { c.fillStyle = '#c17a45'; c.fillRect(0, 0, 256, 256); const r = Comum.sorte(2); for (let i = 0; i < 900; i++) { c.fillStyle = ['rgba(120,70,35,.5)', 'rgba(240,200,150,.45)', 'rgba(90,50,25,.55)'][i % 3]; c.beginPath(); c.ellipse(r() * 256, r() * 256, 1 + r() * 4.5, 1 + r() * 2.2, r() * 3, 0, 7); c.fill(); } }); const rol = por(rm.geo(), new THREE.MeshStandardMaterial({ map: pin, roughness: 0.9 })); { const a = rol.geometry.attributes, q = a.position; for (let i = 0; i < q.count; i++) a.uv.setXY(i, Math.abs(q.getY(i) - 0.06) > 0.058 ? q.getX(i) * 2.4 : Math.atan2(q.getZ(i), q.getX(i)) * 0.5, Math.abs(q.getY(i) - 0.06) > 0.058 ? q.getZ(i) * 2.4 : q.getY(i) * 2.4); } rol.castShadow = rol.receiveShadow = true;
    // mist, and the ring that shows where to pour
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(90 * 3).fill(-9), 3)); const mi = new THREE.Points(bg, new THREE.PointsMaterial({ map: mancha([[0, 'rgba(255,255,255,.95)'], [0.4, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']]), size: 0.02, transparent: true, depthWrite: false, toneMapped: false })); mi.frustumCulled = false; mi.renderOrder = 8; cena.add(mi);
    const anel = por(new THREE.TorusGeometry(0.262, 0.007, 8, 60).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: cor('#ffe08a'), transparent: true, depthWrite: false, toneMapped: false }), 0, BOCA + 0.02, 0); anel.renderOrder = 9;
    return (s = { cena, cam, sol, fundo, vid, seixos, pd, grao, mig, terra, AN, LA, SK, rol, mi, anel, itens: new THREE.Group(), raio: new THREE.Raycaster() }), cena.add(s.itens), s;
  }
  const suave = (l, n) => new THREE.SplineCurve(l.map((q) => new THREE.Vector2(...q))).getPoints(n), feitas = {};
  function vestirVidro() { const n = JARROS[p.jarro] ? p.jarro : 'luna', k = JARROS[n], [f, d] = feitas[n] ||= [new THREE.LatheGeometry(suave(forma(FORA, k), 70), 72), new THREE.LatheGeometry(suave(forma(DENTRO, k), 50), 64)]; s.vid.forEach((m, i) => { m.malha.geometry = i % 3 ? d : f; m.uniforms.tom.value.set(k.tom); }); s.larg = k.g; s.rol.scale.set(k.g, 1, k.g); s.anel.scale.set(k.g, 1, k.g); }
  function medir() {
    W = innerWidth; H = innerHeight; montar(); const c = s.cam, deit = W > H, livre = deit ? [70, 60, W - 120, H - 14] : [10, 66, W - 10, H - 128], tan = Math.tan(c.fov * PI / 360); c.aspect = W / H; const inc = 0.2, alt = 1.1, D = Math.max(alt / ((livre[3] - livre[1]) / H), 0.8 / ((livre[2] - livre[0]) / W) / c.aspect) / 2 / tan, cy = 0.49, m = 2 * D * tan / H; c.position.set(0, cy + Math.sin(inc) * D, Math.cos(inc) * D); c.lookAt(0, cy, 0); c.setViewOffset(W, H, W / 2 - (livre[0] + livre[2]) / 2, H / 2 - (livre[1] + livre[3]) / 2, W, H); c.updateProjectionMatrix(); c.updateMatrixWorld();
    // the backdrop fills whatever the camera sees behind the table
    const f = s.fundo; f.quaternion.copy(c.quaternion); const e = D + 2.6; f.position.copy(c.position).add(V(0, 0, -e).applyQuaternion(c.quaternion)); const h = 2 * e * tan * 1.5, w = Math.max(h, h * c.aspect); f.scale.set(w, Math.max(h, w * 0.75), 1); f.translateY(h * 0.12); sujo = true; s.px = 1 / m;
  }
  const naTela = (x, y, z) => { pt.set(x, y, z).project(s.cam); return [(pt.x + 1) / 2 * W, (1 - pt.y) / 2 * H]; };
  /** the finger on a plane: upright through the middle of the jar, or lying at soil level */
  function noPlano(x, y, deitado) { s.raio.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / H * 2 }, s.cam); const P = deitado ? new THREE.Plane(V(0, 1, 0), -deitado) : new THREE.Plane(V(0, 0, 1), -0.05); return s.raio.ray.intersectPlane(P, V(0, 0, 0)) || V(0, 2, -9); }
  const dentro = (x, y) => { const q = noPlano(x, y); return Math.abs(q.x) < 0.42 && q.y > -0.04 && q.y < BOCA + 0.22; };

  // ================= soil and stones
  const coluna = (x) => { const f = lim((x / RI + 1) / 2, 0, 1) * (R.COLUNAS - 1), i = Math.min(R.COLUNAS - 2, f | 0); return p.terra[i] + (p.terra[i + 1] - p.terra[i]) * (f - i); };
  const ruga = (x, z) => 0.006 * Math.sin(x * 31 + z * 17) + 0.005 * Math.sin(z * 43 - x * 23 + 1.3) + 0.012 * Math.sin(x * 9 + 2) * Math.cos(z * 8);
  /** height of the ground at a point of the jar */
  function solo(x, z) { const m = R.media(p.terra), h = m + (coluna(x) - m) * (1 - 0.55 * (z * z) / (RI * RI)); return SEIXO - 0.022 + Math.min(1, h / 0.03) * (0.01 + ruga(x, z) * Math.min(1, h / 0.1)) + h * 0.68; }
  function terraMalha() {
    const g = s.terra.geometry, P = g.attributes.position, C = g.attributes.color, U = g.attributes.uv, { AN, LA, SK } = s, um = lim((p.umidade - 30) / 60, 0, 1), esc = 1 - um * 0.38, mus = p.itens.filter((i) => MUSGO.includes(i.esp) && vis.get(i)?.a >= 1).map((i) => lugar(i)), a = cor('#7b5232'), b = cor('#4b2f1a'), v = cor('#5c7d2f'), k = new THREE.Color(); s.terra.visible = R.media(p.terra) > 0.002;
    const por = (i, x, y, z, f, verde) => { P.setXYZ(i, x, y, z); k.copy(a).lerp(b, f).multiplyScalar(esc); if (verde > 0) k.lerp(v, verde); C.setXYZ(i, k.r, k.g, k.b); U.setXY(i, x * 1.5 + (verde < 0 ? 0 : 0), z * 1.5 + y * 1.5); }, gr = (x, z) => { const q = Math.sin(x * 371.3 + z * 713.7) * 9341.7; return q - Math.floor(q); }, vd = (x, z) => { let m = 0; for (const q of mus) m = Math.max(m, 1 - Math.hypot(x - q[0], z - q[2]) / 0.15); return lim(m * 1.3, 0, 0.85); };
    por(0, 0, solo(0, 0), 0, 0.4, vd(0, 0)); for (let j = 0; j < LA; j++) { const w = j / LA * 2 * PI, cx = Math.cos(w), cz = Math.sin(w); let top = 0; for (let i = 0; i < AN; i++) { const r = (i + 1) / AN * (RI - 0.006), x = cx * r, z = cz * r; top = solo(x, z); por(1 + i * LA + j, x, top, z, gr(x, z), vd(x, z)); } for (let i = 0; i < SK; i++) { const u = (i + 1) / SK, base = Math.min(top - 0.001, 0.132 + 0.011 * Math.sin(w * 23) + 0.008 * Math.sin(w * 41 + 1)), y = top + (base - top) * u; por(1 + (AN + i) * LA + j, cx * (RI - 0.0045), y, cz * (RI - 0.0045), 0.3 + 0.6 * gr(cx + u, cz), u < 0.3 ? vd(cx * RI, cz * RI) * 0.6 : 0); U.setXY(1 + (AN + i) * LA + j, w * 0.5, y * 1.5); } }
    s.mig.visible = s.terra.visible; for (let i = 0; i < 230; i++) { const q = gr(i * 0.37, 0.1), u = gr(0.7, i * 0.53), w = i * 2.4, cima = i > 140, rr = cima ? Math.sqrt(q) * (RI - 0.03) : RI - 0.007, x = Math.cos(w) * rr, z = Math.sin(w) * rr, t = solo(x, z); instancia(s.mig, i, x, cima ? t : 0.135 + (t - 0.135) * u, z, (0.0032 + 0.005 * gr(i * 0.11, i * 0.07)) * Math.min(1, R.media(p.terra) / 0.05), [i, i * 2, 0]); } s.mig.instanceMatrix.needsUpdate = true;
    P.needsUpdate = C.needsUpdate = U.needsUpdate = true; g.computeVertexNormals();
  }
  const instancia = (m, i, x, y, z, e, a) => { m.setMatrixAt(i, M4.compose(pt.set(x, y, z), Q4.setFromEuler(E3.set(a[0], a[1], a[2])), V(e, e, e))); };
  const cheioP = () => R.media(p.pedra) >= PEDRA * 0.85, quantas = () => (cheioP() ? s.pd.length : Math.round(R.media(p.pedra) / PEDRA * s.pd.length)); let postas = 0;
  function pedras(dt) {
    const n = quantas(); let caindo = 0; for (let i = 0; i < s.pd.length; i++) { const q = s.pd[i]; if (i < postas) { if (q.t <= 0 && q.y <= 0) { if (sujo) instancia(s.seixos, i, ...q.q, q.e, q.a); continue; } caindo++; if (q.t > 0) { q.t -= dt; instancia(s.seixos, i, 0, -9, 0, 0.001, q.a); continue; } q.vy += 5.2 * dt; q.y -= q.vy * dt; const f = lim(q.y / (BOCA - q.q[1]), 0, 1); if (q.y <= 0) { q.y = 0; if (somT <= 0) { somT = 0.075 + Math.random() * 0.05; Som.toca('j_pedra', { v: 0.22 + Math.random() * 0.12, var: 0.25 }); } } instancia(s.seixos, i, q.q[0] + (q.x0 - q.q[0]) * f, q.q[1] + q.y, q.q[2] * (1 - f), q.e, [q.a[0] + q.y * 9, q.a[1], q.a[2] + q.y * 7]); } else if (sujo || i < n + 40) instancia(s.seixos, i, 0, -9, 0, 0.001, q.a); }
    if (postas < n) for (; postas < n; postas++) { const q = s.pd[postas]; q.y = 0; q.t = 0; instancia(s.seixos, postas, ...q.q, q.e, q.a); } s.seixos.instanceMatrix.needsUpdate = true; return caindo;
  }
  function despejar(dt) {
    if(despeja?.auto) despeja.x=.135*Math.sin(performance.now()*.005); somT -= dt; if (despeja && passo === 0) { despeja.n = (despeja.n || 0) + dt * 62; for (; despeja.n >= 1 && postas < s.pd.length; despeja.n--) { const q = s.pd[postas++]; q.x0 = despeja.x + (Math.random() - 0.5) * 0.05; q.y = BOCA + 0.12 - q.q[1]; q.vy = 0.5; q.t = Math.random() * 0.03; } p.pedra.fill(PEDRA * postas / s.pd.length); }
    if (despeja && passo === 1) { if (somT < 0) { somT = 0.17; Som.toca('j_terra', { v: 0.4, var: 0.18 }); } despeja.n = (despeja.n || 0) + dt * 300; for (; despeja.n >= 1 && graos.length < 200; despeja.n--) graos.push({ x: despeja.x + (Math.random() - 0.5) * 0.07, y: BOCA + 0.1 + Math.random() * 0.06, z: (Math.random() - 0.5) * 0.12, vx: (Math.random() - 0.5) * 0.16, vz: (Math.random() - 0.5) * 0.3, vy: 0.4, e: 0.0045 + Math.random() * 0.008, a: [Math.random() * 6, Math.random() * 6, 0] }); }
    for (let i = graos.length - 1; i >= 0; i--) { const q = graos[i]; q.vy += 4.6 * dt; q.y -= q.vy * dt; const l = q.y > OMBRO ? GOLA - 0.02 : RI - 0.03; q.x = lim(q.x + q.vx * dt, -l, l); q.z = lim(q.z + q.vz * dt, -0.2, 0.2); if (q.y <= Math.max(solo(q.x, q.z), SEIXO)) { const c = lim(Math.round((q.x / RI + 1) / 2 * (R.COLUNAS - 1)), 0, R.COLUNAS - 1); for (const [o, k] of [[-1, 0.25], [0, 0.5], [1, 0.25]]) { const j = lim(c + o, 0, R.COLUNAS - 1); if (p.terra[j] < 0.26) p.terra[j] += 0.0085 * k; } graos.splice(i, 1); sujo = true; } }
    for (let i = 0; i < 200; i++) { const q = graos[i]; if (q) instancia(s.grao, i, q.x, q.y, q.z, q.e, q.a); else instancia(s.grao, i, 0, -9, 0, 0.001, [0, 0, 0]); } s.grao.instanceMatrix.needsUpdate = true;
    const lisa = despeja ? 0.004 : 0.0009; if (graos.length) assenta = 2.5; else if (assenta > 0) { assenta -= dt; sujo = true; } if (assenta > 0) for (let v = 0; v < 6; v++) for (let c = 0; c < R.COLUNAS - 1; c++) { const q = p.terra[c] - p.terra[c + 1]; if (Math.abs(q) > lisa) { const m = (Math.abs(q) - lisa) * 0.3 * Math.sign(q); p.terra[c] -= m; p.terra[c + 1] += m; } }
    const caindo = pedras(dt); if (fase && passo === 0 && postas >= s.pd.length && !caindo) conferir(); if (fase && passo === 1) conferir();
  }

  // ================= what lives in it
  const largura = {}; const largo = (e) => largura[e] ??= (() => { const b = Jarro.geo(e).boundingBox; return Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z); })();
  /** place on the ground, far enough from the glass for its leaves */
  function lugar(it) { const m = Math.max(0.05, RI - 0.03 - largo(it.esp) * R.porte(it) * (viva(it) ? 0.5 : 0.95)), q = noDisco((it.x * 2 - 1) * m, (it.z * 2 - 1) * m, m); return [q[0], solo(...q) - 0.004, q[1]]; }
  const noDisco = (x, z, m) => { const r = Math.hypot(x, z); return r > m ? [x / r * m, z / r * m] : [x, z]; };
  function malha(it) { let v = vis.get(it); if (!v) { const m = Jarro.peca(it.esp, it.n); s.itens.add(m); vis.set(it, (v = { m, a: 1, d: 0, vd: 0, ach: 0, de: null })); } return v; }
  const viva = (it) => ['planta', 'musgo'].includes(R.ESPECIES[it.esp].tipo);
  function vestir(dt) {
    for (const [it, v] of vis) if (!p.itens.includes(it) && arr?.it !== it) { s.itens.remove(v.m); vis.delete(it); sujo = true; }
    for (const it of p.itens) { const v = malha(it), L = lugar(it), e = R.porte(it); let [x, y, z] = L, ap = 1; if (v.a < 1) { // up, over the mouth, down through the neck
        v.a = Math.min(1, v.a + dt / 0.75); const a = v.a, B = [v.de, [0, Math.max(BOCA + 0.16, v.de[1]), 0], [L[0] * 0.3, OMBRO, L[2] * 0.3], L], u = a < 0.4 ? [0, a / 0.4] : a < 0.65 ? [1, (a - 0.4) / 0.25] : [2, (a - 0.65) / 0.35], k = u[0] === 2 ? u[1] * u[1] : u[1] * u[1] * (3 - 2 * u[1]), q = B[u[0]], w = B[u[0] + 1]; x = q[0] + (w[0] - q[0]) * k; y = q[1] + (w[1] - q[1]) * k; z = q[2] + (w[2] - q[2]) * k; ap = 1 - 0.45 * Math.max(0, 1 - Math.abs(y - BOCA) / 0.3);
        if (v.a >= 1) { v.ach = 0.28; v.vd += (Math.random() - 0.5) * 2; sujo = true; Som.toca(viva(it) ? 'j_terra' : 'j_pedra', { v: viva(it) ? 0.34 : 0.4 }); Comum.vibrar(8); setTimeout(conferir, 450); } }
      v.ach += (0 - v.ach) * Math.min(1, dt * 9); v.vd += (-v.d * 60 - v.vd * 5) * dt; v.d += v.vd * dt; const o = R.ESPECIES[it.esp].onda || 0; v.m.position.set(x, y, z); v.m.rotation.set(o * 0.12 * Math.sin(tempo * 0.7 + it.x * 5), viva(it) ? it.n * 6.28 : (it.n - 0.5) * 1.1 + (it.esp === 'caracol' ? 0.9 : 0), o * 0.2 * Math.sin(tempo * 0.9 + it.x * 9) + v.d * 0.5); v.m.scale.set(e * ap * (1 + v.ach * 0.4), e * (0.86 + 0.14 * it.saude) * (1 - v.ach), e * ap * (1 + v.ach * 0.4)); }
    if (arr) { const v = malha(arr.it), q = noPlano(arr.x, arr.y); arr.p = [q.x, q.y - Jarro.altura[arr.it.esp] * 0.4, 0.05]; v.m.position.set(q.x, arr.p[1], q.z + 0.4); v.m.rotation.set(0, arr.it.n * 6.28 * viva(arr.it), lim(arr.vx * -0.02, -0.3, 0.3)); v.m.scale.setScalar(R.porte(arr.it) * 0.8); arr.vx *= 0.9; }
  }

  // ================= steps and tray
  function barra() {
    const b = $('#oBarra'); b.replaceChildren(); const add = (n, img, txt, f) => { const e = document.createElement('button'); e.className = 'item' + (fase ? ' nova' : ''); e.dataset.n = n; e.innerHTML = `<img src="${img}" alt="" draggable="false"><span>${txt}</span>`; f(e); b.append(e); return e; };
    if(fase && passo<2){
      const saco=document.createElement('button');
      saco.className='item saco'; saco.textContent=passo===1?t('terra'):(Comum.idioma==='pt'?'Pedras':'Pebbles');
      saco.onpointerdown=ev=>{
        if(despeja || arr) return;
        ev.preventDefault(); saco.setPointerCapture(ev.pointerId);
        const sombra=saco.cloneNode(true);
        sombra.style.cssText='position:fixed;z-index:999;pointer-events:none;transform:translate(-50%,-80%);background:#68472c;color:white;border-radius:18px;padding:12px';
        document.body.append(sombra);
        const mover=e=>{sombra.style.left=e.clientX+'px';sombra.style.top=e.clientY+'px';sombra.style.opacity=dentro(e.clientX,e.clientY)?'1':'.72'};
        mover(ev); saco.onpointermove=mover;
        saco.onlostpointercapture=()=>{sombra.remove();saco.onpointermove=null;};
        saco.onpointerup=e=>{
          sombra.remove();if(!dentro(e.clientX,e.clientY))return;
          despeja={auto:true,x:lim(noPlano(e.clientX,e.clientY).x,-.13,.13)};
          Som.toque();
        };
      };
      b.append(saco);
    }
    const itens = fase ? (passo === 2 ? MUSGO.slice(0, 2) : passo === 3 ? PLANTA.slice(0, 4) : []) : [...(Jogo.d.compras.mudas ? PLANTA : PLANTA.slice(0,4)), ...MUSGO, ...EXTRA]; b.style.justifyContent = 'safe center'; for (const n of itens) add(n, Jarro.retrato(n), '', (e) => { e.style.touchAction='none'; e.onpointerdown = (ev) => { e.setPointerCapture(ev.pointerId); pegar(ev,n); }; });
    if (fase && passo === 0) for (const n in JARROS) add('jarro-' + n, `arte/j/${n}.webp`, '', (e) => { e.classList.toggle('sel', (p.jarro || 'luna') === n); e.onclick = () => { p.jarro = n; vestirVidro(); Som.toca('j_vidro', { v: 0.35 }); Jogo.guardar(); barra(); }; });
    if (!fase) b.prepend(add('agua', 'arte/t/borrifador.webp', t('borrifar'), (e) => { e.onclick = () => borrifar(0); }));
  }
  function dica() { if (fase) Jogo.dica(t(DICA[passo]), 0); }
  function avanca() { passo++; despeja = null; Som.pronto(); barra(); dica(); Jogo.guardar(); if (passo === 5) { const f = fase; fase = null; espera = 0.5; Jogo.terminou(f); Jogo.dica(t('fechado'), 6000); setTimeout(() => aberto && barra(), 1500); } }
  const conta = (l) => p.itens.filter((i) => l.includes(i.esp)).length, cheio = () => R.media(p.terra) >= QUER;
  function conferir() { if (!fase) return; if (passo === 0 && cheioP() || passo === 1 && cheio() || passo === 2 && conta(MUSGO) >= 2 || passo === 3 && conta(PLANTA) >= 3 || passo === 4 && p.umidade > 74) avanca(); }
  function borrifar(x) { espera = Math.max(espera, 1.5); p.umidade = Math.min(90, p.umidade + 14); Som.toca('borrifa', { v: 0.4 }); Som.toca('j_molha', { v: 0.16, em: 0.22 }); Comum.vibrar(8); nevoa = 1; sujo = true; for (let i = 0; i < 46 && bruma.length < 90; i++) bruma.push({ x: x * 0.4 + (Math.random() - 0.5) * 0.1, y: BOCA + 0.1, z: (Math.random() - 0.5) * 0.1, vx: (Math.random() - 0.5) * 0.45, vy: -0.5 - Math.random() * 0.7, vz: (Math.random() - 0.5) * 0.4, t: -Math.random() * 0.2 }); for (const v of vis.values()) v.vd += (Math.random() - 0.5) * 1.6; Jogo.guardar(); setTimeout(conferir, 500); }
  function pegar(e, esp, it) { e.preventDefault(); if (arr || !it && p.itens.length >= R.MAX_ITENS) return; Som.folha(); arr = { id: e.pointerId, it: it || { esp, x: 0.5, z: 0.5, idade: R.ESPECIES[esp].tipo === 'enfeite' ? 0 : 1.6, saude: 1, n: Math.random() }, x: e.clientX, y: e.clientY - 46, vx: 0, novo: !it, x0: e.clientX, y0: e.clientY }; if (it) p.itens = p.itens.filter((q) => q !== it); }
  addEventListener('pointermove', (e) => { if (!aberto) return; if (arr?.id === e.pointerId) { arr.vx = e.clientX - arr.x; arr.x = e.clientX; arr.y = e.clientY - 46; } if (despeja?.id === e.pointerId) despeja.x = lim(noPlano(e.clientX, e.clientY).x, -0.15, 0.15); });
  const solta = (e) => {
    if (despeja?.id === e.pointerId) { despeja = null; Jogo.guardar(); } if (arr?.id !== e.pointerId) return; const a = arr, it = a.it; arr = null;
    if(e.type==='pointercancel'){ if(!a.novo)p.itens.push(it); return; }
    a.x=e.clientX; a.y=e.clientY;
     const clique = a.novo && Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < 9; malha(it);
    if (clique) { it.x = 0.12 + ((p.itens.length * 0.37) % 0.76); it.z = 0.2 + ((p.itens.length * 0.53) % 0.75); } else if (!dentro(a.x, a.y) && !dentro(a.x,a.y-46)) { Som.toque(); Jogo.guardar(); return; }
    else { const m = Math.max(0.05, RI - 0.03 - largo(it.esp) * R.porte(it) * (viva(it) ? 0.5 : 0.95)), q = noPlano(a.x, a.y - 16, solo(0, 0)), [x, z] = noDisco(lim(q.x, -0.4, 0.4), lim(q.z, -0.4, 0.4), m); it.x = lim((x / m + 1) / 2, 0, 1); it.z = lim((z / m + 1) / 2, 0, 1); }
    p.itens.push(it); const v = malha(it); v.a = 0; v.de = a.p && !clique ? [a.p[0], a.p[1], 0.35] : [0, BOCA + 0.2, 0.3]; Jogo.guardar();
  };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  area.addEventListener('pointerdown', (e) => {
    if (!aberto || !s) return; const x = e.clientX, y = e.clientY; if (!dentro(x, y)) return; area.setPointerCapture?.(e.pointerId); if (fase && passo < 2) { despeja = { id: e.pointerId, x: lim(noPlano(x, y).x, -0.15, 0.15) }; return; }
    const alvo = !fase && p.itens.map((i) => { const L = lugar(i), h = Jarro.altura[i.esp] * R.porte(i), a = naTela(...L), b = naTela(L[0], L[1] + h, L[2]), l = largo(i.esp) * R.porte(i) * s.px * 0.75; return [i, L[2], Math.abs(x - a[0]) < Math.max(20, l) && y < a[1] + 10 && y > b[1] - 6]; }).filter((q) => q[2]).sort((a, b) => b[1] - a[1])[0]; if (alvo) return pegar(e, alvo[0].esp, alvo[0]); Som.toca('j_vidro', { v: 0.2, var: 0.08 }); if (!fase || passo === 4) borrifar(noPlano(x, y).x);
  });

  function quadro(agora) {
    laco = 0; if (!aberto || document.hidden) return; const real = (agora - antes) / 1000, dt = Math.min(0.08, real); antes = agora; tempo += dt; let r = Math.min(0.4, Math.max(0.002, real)); do { despejar(Math.min(0.04, r)); r -= 0.04; } while (r > 0.001); vestir(dt); if (sujo) { terraMalha(); sujo = false; }
    nevoa = Math.max(0, nevoa - dt * 0.35); const um = lim((p.umidade - 45) / 45, 0, 1); for (const m of s.vid) { m.uniforms.nevoa.value = nevoa * 0.6; m.uniforms.umido.value += (um * 0.75 - m.uniforms.umido.value) * Math.min(1, dt * 1.5); }
    // the cork waits on the table while there is work to do, and closes the jar afterwards
    espera -= dt; const quer = fase || arr || espera > 0 || [...vis.values()].some((v) => v.a < 1) ? 0 : 1, tinha = tampa; tampa = lim(tampa + (quer ? dt : -dt) / 0.7, 0, 1); if (tampa >= 1 && tinha < 1) { Som.toca('j_rolha', { v: 0.6 }); Comum.vibrar(18); } const k = tampa * tampa * (3 - 2 * tampa), arco = Math.sin(k * PI) * 0.18; s.rol.position.set(0.33 * (1 - k), k * (BOCA - 0.045) + arco * 1.2 + 0.001, -0.5 * (1 - k)); s.rol.rotation.set(0, 0.6, -arco * 1.3);
    { const P = s.mi.geometry.attributes.position; for (let i = bruma.length - 1; i >= 0; i--) { const q = bruma[i]; q.t += dt; if (q.t < 0) continue; q.vx *= 0.985; q.vy *= 0.985; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.t > 1 || q.y < solo(q.x, q.z)) bruma.splice(i, 1); } for (let i = 0; i < 90; i++) { const q = bruma[i]; P.setXYZ(i, q ? q.x : 0, q && q.t > 0 ? q.y : -9, q ? q.z : 0); } P.needsUpdate = true; }
    const chama = fase && passo < 2 && !despeja; s.anel.visible = !!chama; if (chama) { s.anel.material.opacity = 0.45 + 0.45 * Math.sin(tempo * 4); s.anel.position.y = BOCA + 0.05 + 0.015 * Math.sin(tempo * 4); }
    const ren = Mundo.ren; ren.toneMappingExposure = 1.02; ren.shadowMap.needsUpdate = true; ren.render(s.cena, s.cam); Mundo.sujarSombra(); laco = requestAnimationFrame(quadro);
  }
  window.Telas.terrario = {
    async abrir(id, f) { fase = f; await Motor.carregar('estufa'); await new Promise(requestAnimationFrame); p = crescer(); montar(); passo = !f ? 0 : !cheioP() ? 0 : !cheio() ? 1 : conta(MUSGO) < 2 ? 2 : conta(PLANTA) < 3 ? 3 : 4; aberto = true; for (const v of vis.values()) s.itens.remove(v.m); vis.clear(); graos = []; bruma = []; arr = despeja = null; postas = quantas(); for (const q of s.pd) q.y = q.t = 0; tampa = f ? 0 : 1; espera = 0; sujo = true; medir(); vestirVidro(); barra(); if (f) setTimeout(dica, 500); else if (R.vivos(p).some((i) => R.humor(p, i) === 'sede')) setTimeout(() => Jogo.dica(t('sede'), 5000), 600); antes = performance.now(); if (!laco) laco = requestAnimationFrame(quadro); },
    fechar() { aberto = false; cancelAnimationFrame(laco); laco = 0; if (arr && !arr.novo) p.itens.push(arr.it); arr = despeja = null; Jogo.guardar(); }, pausar(v) { if (v) despeja = null; else if (aberto && !laco) { antes = performance.now(); laco = requestAnimationFrame(quadro); } },
  };
  addEventListener('resize', () => aberto && medir());
  return { teste: { get passo() { return passo; }, get p() { return p; }, naTela, lugar, get s() { return s; } } };
})();
