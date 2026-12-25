// A máquina em 3D: gabinete, luzes, mapa de ambiente feito por código, brinquedos, garra e mira.
const Cena = (() => {
  'use strict';
  const T = THREE, M = Modelos, H = GruaRegras.TRILHO;
  T.ColorManagement.legacyMode = false;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  let ren, cena, cam, sol, plast, metal, cromo, chao, gabinete, garra, cabo, carro, ponte, anel, linha, grupoBrinq, vidroAcr = [], lampadas = [];
  const malhas = new Map();
  let chuva = -9, az = 0, azAlvo = 0, rect = null, W = 1, Hh = 1, buracoAtual = '';

  function ambiente() {
    // sala de estúdio: céu azulado, chão quente e painéis de luz que viram reflexos no plástico
    const s = new T.Scene();
    const g = new T.SphereGeometry(20, 32, 16), p = g.attributes.position, cores = [];
    const alto = new T.Color('#cfdcd8'), meio = new T.Color('#8d8a78'), baixo = new T.Color('#b98a62'), c = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 20;
      if (y > 0) c.copy(meio).lerp(alto, y); else c.copy(meio).lerp(baixo, -y);
      cores.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(cores, 3));
    s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
    const painel = (w, h, pos, cor, forca) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(cor).multiplyScalar(forca), side: T.DoubleSide }));
      m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m);
    };
    painel(12, 8, [-9, 12, 8], '#fff6e8', 5);
    painel(3, 12, [14, 4, 4], '#dfe8ff', 3.2);
    painel(2, 10, [-14, 3, -2], '#ffd9a8', 2.4);
    painel(10, 1.2, [0, 3, -15], '#ffffff', 2.5);
    for (let i = 0; i < 14; i++) painel(0.8, 0.8, [Math.cos(i * 0.45) * 15, 6 + (i % 3), Math.sin(i * 0.45) * 15], ['#ffd98a', '#ffb27a', '#ffe9c0'][i % 3], 4);
    const pm = new T.PMREMGenerator(ren);
    const tex = pm.fromScene(s, 0.03).texture;
    pm.dispose();
    return tex;
  }

  function textura(w, h, desenhar) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    desenhar(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    return t;
  }

  const pl = (cor, o = {}) => new T.MeshStandardMaterial({ color: cor, roughness: 0.28, metalness: 0, envMapIntensity: 0.75, ...o });
  const peca = (pai, geo, mat, pos, sombra = true) => { const m = new T.Mesh(geo, mat); if (pos) m.position.set(...pos); m.castShadow = sombra; m.receiveShadow = true; pai.add(m); return m; };
  const barra = (pai, a, b, r, mat) => {
    const d = b.clone().sub(a), m = peca(pai, new T.CylinderGeometry(r, r, d.length(), 16), mat);
    m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
  };

  function montarChao(b) {
    if (chao) { chao.traverse((o) => o.geometry?.dispose()); cena.remove(chao); }
    chao = new T.Group(); cena.add(chao);
    const forma = new T.Shape();
    forma.moveTo(-5, -4); forma.lineTo(5, -4); forma.lineTo(5, 4); forma.lineTo(b.x1, 4); forma.lineTo(b.x1, b.z0); forma.lineTo(-5, b.z0); forma.lineTo(-5, -4);
    const g = new T.ShapeGeometry(forma), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 5) / 10, (p.getY(i) + 4) / 8);
    g.rotateX(Math.PI / 2);
    const tex = textura(640, 512, (c, w, h) => {
      c.fillStyle = '#54786a'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < 9; y++) for (let x = 0; x < 11; x++) {
        c.save(); c.translate(x * 64 + (y % 2) * 32, y * 64); c.rotate((x + y) * 0.7);
        c.fillStyle = ['#628775', '#6b907c', '#5c8070'][(x * 2 + y) % 3];
        c.beginPath();
        for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5, r = i % 2 ? 9 : 20; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        c.fill(); c.restore();
      }
    });
    tex.flipY = false;
    peca(chao, g, pl('#ffffff', { map: tex, roughness: 0.55, side: T.DoubleSide }), null, false);
    // caixa de prêmios: poço escuro com aro amarelo e muretas de acrílico
    const w = b.x1 - b.x0, d = b.z1 - b.z0, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    const escuro = pl('#22332d', { roughness: 0.6, side: T.DoubleSide });
    peca(chao, new T.PlaneGeometry(w, d), escuro, [cx, -1.75, cz], false).rotation.x = -Math.PI / 2;
    peca(chao, new T.PlaneGeometry(w, 1.75), escuro, [cx, -0.88, b.z0], false);
    peca(chao, new T.PlaneGeometry(d, 1.75), escuro, [b.x1, -0.88, cz], false).rotation.y = Math.PI / 2;
    const am = pl('#d9a441');
    for (const [a, z] of [[V(b.x0, 0.03, b.z0), V(b.x1, 0.03, b.z0)], [V(b.x1, 0.03, b.z0), V(b.x1, 0.03, b.z1)]]) barra(chao, a, z, 0.09, am);
    const acr = new T.MeshStandardMaterial({ color: '#d9e6d8', transparent: true, opacity: 0.26, roughness: 0.05, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.6 });
    const rosa = pl('#b98a3a');
    peca(chao, new T.PlaneGeometry(w, 1.1), acr, [cx, 0.55, b.z0], false);
    peca(chao, new T.PlaneGeometry(d, 1.1), acr, [b.x1, 0.55, cz], false).rotation.y = Math.PI / 2;
    barra(chao, V(b.x0, 1.1, b.z0), V(b.x1, 1.1, b.z0), 0.07, rosa);
    barra(chao, V(b.x1, 1.1, b.z0), V(b.x1, 1.1, b.z1), 0.07, rosa);
    barra(chao, V(b.x1, 0, b.z0), V(b.x1, 1.1, b.z0), 0.07, rosa);
    barra(chao, V(b.x1, 0, b.z1), V(b.x1, 1.1, b.z1), 0.07, rosa);
  }

  function montarGabinete() {
    gabinete = new T.Group(); cena.add(gabinete);
    const verm = pl('#8a3b2c'), branco = pl('#f3e8d0'), amar = pl('#d9a441'), azulE = pl('#2f4a42', { roughness: 0.5 });
    const R = M.caixaRedonda;
    // base: três faces fechadas e frente com vidro da caixa de prêmios
    peca(gabinete, R(10.9, 2.6, 0.5, 0.22), verm, [0, -3.0, 4.35]);
    peca(gabinete, R(0.5, 4.1, 8.9, 0.22), verm, [-5.25, -2.2, 0]);
    peca(gabinete, R(0.5, 4.1, 8.9, 0.22), verm, [5.25, -2.2, 0]);
    peca(gabinete, R(10.9, 4.1, 0.5, 0.22), verm, [0, -2.2, -4.35]);
    peca(gabinete, R(7.4, 1.9, 0.5, 0.22), verm, [1.75, -0.95, 4.35]);
    peca(gabinete, R(0.45, 1.9, 0.5, 0.2), verm, [-5.22, -0.95, 4.35]);
    peca(gabinete, R(11.2, 0.34, 0.75, 0.16), branco, [0, 0.02, 4.42]);
    peca(gabinete, R(11.2, 0.5, 9.3, 0.22), azulE, [0, -4.4, 0]);
    peca(gabinete, R(2.9, 1.9, 0.18, 0.08), new T.MeshStandardMaterial({ color: '#bfe8ff', transparent: true, opacity: 0.18, roughness: 0.04, envMapIntensity: 2, depthWrite: false }), [-3.6, -0.95, 4.55], false);
    peca(gabinete, M.toro(0.55, 0.13), amar, [1.6, -1.5, 4.62]);
    peca(gabinete, M.esfera(0.3), branco, [1.6, -1.5, 4.62]);
    for (let i = 0; i < 3; i++) peca(gabinete, M.esfera(0.2), [amar, pl('#6a9b62'), pl('#4f82a8')][i], [3.1 + i * 0.6, -1.5, 4.62]);
    // colunas cromadas e teto
    for (const x of [-5.15, 5.15]) for (const z of [-4.25, 4.25]) {
      const alto = z > 0 ? 2.1 : H + 0.6;
      barra(gabinete, V(x, 0, z), V(x, alto, z), z > 0 ? 0.13 : 0.19, cromo);
      peca(gabinete, M.esfera(z > 0 ? 0.24 : 0.3), amar, [x, alto + 0.1, z]);
    }
    barra(gabinete, V(-5.15, H + 0.6, -4.25), V(5.15, H + 0.6, -4.25), 0.14, verm);
    for (const x of [-5.15, 5.15]) barra(gabinete, V(x, H + 0.6, -4.25), V(x, H + 0.6, -2.6), 0.14, verm);
    // letreiro com lâmpadas
    peca(gabinete, R(10.6, 1.55, 0.5, 0.3), verm, [0, H + 1.55, -4.35]);
    const letreiro = textura(1024, 128, (c) => {
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 92px Grand, system-ui';
      c.lineWidth = 16; c.strokeStyle = '#2f4a42'; c.lineJoin = 'round'; c.strokeText('MARIGOLD FAIR', 512, 72);
      c.fillStyle = '#fff4d8'; c.fillText('MARIGOLD FAIR', 512, 72);
    });
    const placa = new T.Mesh(new T.PlaneGeometry(9.6, 1.2), new T.MeshBasicMaterial({ map: letreiro, transparent: true, toneMapped: false }));
    placa.position.set(0, H + 1.55, -4.08); gabinete.add(placa);
    lampadas = [];
    const gl = M.esfera(0.13, 10);
    for (let i = 0; i < 17; i++) for (const y of [H + 0.82, H + 2.3]) {
      const m = new T.Mesh(gl, new T.MeshBasicMaterial({ color: '#ffe7a0', toneMapped: false }));
      m.position.set(-4.9 + i * 0.6125, y, -4.08); gabinete.add(m); lampadas.push(m);
    }
    // vidros: fundo e laterais com faixas de reflexo
    const reflexo = textura(256, 256, (c) => {
      c.translate(128, 128); c.rotate(0.55);
      for (const [x, w, a] of [[-70, 26, 0.5], [-34, 8, 0.35], [62, 16, 0.25]]) {
        const g = c.createLinearGradient(0, -190, 0, 190); g.addColorStop(0, `rgba(255,255,255,0)`); g.addColorStop(0.45, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.fillRect(x, -190, w, 380);
      }
    });
    const vidro = new T.MeshBasicMaterial({ map: reflexo, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide });
    const fundo = new T.MeshBasicMaterial({ color: '#cfe0d2', transparent: true, opacity: 0.16, depthWrite: false });
    for (const [w, x, z, ry] of [[10.3, 0, -4.27, 0], [8.5, -5.12, 0, Math.PI / 2], [8.5, 5.12, 0, -Math.PI / 2]]) {
      for (const [mat, o] of [[fundo, 0], [vidro, 0.01]]) {
        const m = new T.Mesh(new T.PlaneGeometry(w, H + 0.5), mat);
        m.position.set(x, (H + 0.5) / 2, z); m.rotation.y = ry; m.translateZ(o); gabinete.add(m);
      }
    }
  }

  function montarGrua() {
    for (const z of [-4.1]) barra(cena, V(-5.1, H + 0.3, z), V(5.1, H + 0.3, z), 0.08, cromo);
    ponte = new T.Group(); cena.add(ponte);
    barra(ponte, V(0, H + 0.3, -4.1), V(0, H + 0.3, 3.6), 0.11, cromo);
    carro = new T.Group(); cena.add(carro);
    peca(carro, M.caixaRedonda(1.15, 0.55, 1.15, 0.22), pl('#d9a441'), [0, H + 0.25, 0]);
    peca(carro, M.caixaRedonda(0.5, 0.2, 0.5, 0.08), pl('#2f4a42'), [0, H - 0.08, 0]);
    cabo = peca(cena, new T.CylinderGeometry(0.055, 0.055, 1, 8), new T.MeshStandardMaterial({ color: '#c9d2ea', metalness: 1, roughness: 0.35 }));
    anel = new T.Group(); cena.add(anel);
    const mk = (g) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.92, depthTest: false, depthWrite: false, toneMapped: false })); m.renderOrder = 5; anel.add(m); return m; };
    mk(new T.RingGeometry(0.52, 0.66, 40)).rotation.x = -Math.PI / 2;
    mk(new T.CircleGeometry(0.1, 16)).rotation.x = -Math.PI / 2;
    linha = [];
    const gp = new T.SphereGeometry(0.055, 8, 6);
    for (let i = 0; i < 12; i++) { const m = new T.Mesh(gp, anel.children[0].material); m.renderOrder = 5; cena.add(m); linha.push(m); }
  }

  function modeloGarra(tipo) {
    const g = new T.Group(), G = GruaRegras.GARRAS[tipo];
    const cor = pl({ classica: '#8a3b2c', larga: '#4f82a8', polvo: '#f4649f', torno: '#39406e', ventosa: '#6a9b62', concha: '#ff8a1e' }[tipo]);
    peca(g, new T.CylinderGeometry(0.16, 0.22, 0.35, 20), cromo, [0, 0.42, 0]);
    peca(g, new T.SphereGeometry(0.46, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), cor, [0, 0, 0]);
    peca(g, new T.CylinderGeometry(0.46, 0.4, 0.2, 28), cromo, [0, -0.08, 0]);
    peca(g, M.toro(0.46, 0.07), pl('#d9a441'), [0, 0.02, 0]).rotation.x = Math.PI / 2;
    const dedos = [];
    if (!G.dedos) {
      peca(g, new T.CylinderGeometry(0.17, 0.17, 0.4, 16), cromo, [0, -0.3, 0]);
      const perfil = [[0.16, 0.05], [0.24, -0.1], [0.55, -0.3], [0.6, -0.36], [0.5, -0.35], [0.14, -0.14]].map((p) => new T.Vector2(p[0], p[1]));
      peca(g, new T.LatheGeometry(perfil, 28), pl('#6a9b62', { side: T.DoubleSide, roughness: 0.4 }), [0, -0.45, 0]);
    }
    const e = tipo === 'torno' ? 0.13 : tipo === 'polvo' ? 0.08 : 0.095;
    for (let i = 0; i < G.dedos; i++) {
      const base = new T.Group(); base.rotation.y = -((i / G.dedos) * Math.PI * 2 + 0.5); g.add(base);
      const junta = new T.Group(); junta.position.set(0.34, -0.1, 0); base.add(junta);
      const curva = new T.CatmullRomCurve3([V(0, 0, 0), V(0.34, -0.22, 0), V(0.44, -0.62, 0), V(0.2, -0.98, 0), V(0.02, -1.04, 0)]);
      peca(junta, new T.TubeGeometry(curva, 24, e, 10), cromo);
      peca(junta, M.esfera(e * 1.5, 12), cor, [0, 0, 0]);
      if (tipo === 'concha') peca(junta, M.esfera(0.3, 16), cor, [0.2, -0.95, 0]).scale.set(0.9, 0.35, 1.25);
      else peca(junta, M.esfera(e * 1.5, 12), cor, [0.03, -1.03, 0]);
      dedos.push(junta);
    }
    g.userData = { dedos, raio: G.raio };
    return g;
  }

  // 0 = fechada, 1 = aberta
  function abrirGarra(g, a) {
    const k = g.userData.raio;
    for (const d of g.userData.dedos) { d.rotation.z = -0.28 + a * (0.3 + k * 0.42); d.scale.setScalar(0.82 + k * 0.18); }
  }

  function trocarGarra(tipo) {
    if (garra?.userData.tipo === tipo) return;
    if (garra) cena.remove(garra);
    garra = modeloGarra(tipo); garra.userData.tipo = tipo; garra.scale.setScalar(1.22); cena.add(garra);
  }

  function brinquedo(tipo, cor) {
    const g = new T.Group(), [a, b] = M.geometrias(tipo, cor);
    if (a) peca(g, a, plast);
    if (b) peca(g, b, metal);
    return g;
  }

  function criar(canvas) {
    ren = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    ren.outputEncoding = T.sRGBEncoding;
    ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.02;
    ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
    cena = new T.Scene();
    cena.environment = ambiente();
    cam = new T.PerspectiveCamera(30, 1, 1, 200);
    cena.add(new T.HemisphereLight('#fff0dc', '#8a5a58', 0.35));
    sol = new T.DirectionalLight('#fff2dd', 1.5);
    sol.position.set(-4.5, 16, 7); sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024);
    Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 4, far: 30 });
    sol.shadow.radius = 4; sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.03;
    cena.add(sol);
    const rec = new T.DirectionalLight('#ffd9a8', 0.6); rec.position.set(8, 6, -6); cena.add(rec);
    plast = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, envMapIntensity: 0.6 });
    metal = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0.9, envMapIntensity: 1.15 });
    cromo = new T.MeshStandardMaterial({ color: '#dfe5f5', metalness: 1, roughness: 0.16, envMapIntensity: 1.2 });
    grupoBrinq = new T.Group(); cena.add(grupoBrinq);
    montarGabinete(); montarGrua(); trocarGarra('classica');
  }

  // encaixa o gabinete inteiro dentro do retângulo livre da tela
  function ajustar(w, h, livre) {
    W = w; Hh = h; rect = livre || rect || { x: 0, y: 0, w, h };
    ren.setSize(w, h, false);
    cam.aspect = w / h;
    camera();
  }
  function camera() {
    const el = 0.66, alvo = V(0, 2.5, 0);
    const dir = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    const pts = [];
    for (const x of [-5.45, 5.45]) for (const z of [-4.5, 4.6]) for (const y of [W > Hh ? -4.6 : -2.4, 2.4]) pts.push(V(x, y, z));
    pts.push(V(-5.3, H + 2.4, -4.3), V(5.3, H + 2.4, -4.3));
    let lo = 12, hi = 140, b;
    cam.clearViewOffset();
    for (let i = 0; i < 22; i++) {
      const d = (lo + hi) / 2;
      cam.position.copy(alvo).addScaledVector(dir, d); cam.lookAt(alvo); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      b = [1e9, 1e9, -1e9, -1e9];
      for (const p of pts) {
        const q = p.clone().project(cam), x = ((q.x + 1) / 2) * W, y = ((1 - q.y) / 2) * Hh;
        b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)];
      }
      if (b[2] - b[0] > rect.w || b[3] - b[1] > rect.h) lo = d; else hi = d;
    }
    cam.setViewOffset(W, Hh, (b[0] + b[2]) / 2 - (rect.x + rect.w / 2), (b[1] + b[3]) / 2 - (rect.y + rect.h / 2), W, Hh);
  }

  function limparBrinquedos() { for (const m of malhas.values()) grupoBrinq.remove(m); malhas.clear(); }

  function quadro(partida, dt, t) {
    const m = partida.mundo, b = m.buraco, chave = b.x1 + ':' + b.z0;
    if (chave !== buracoAtual) { buracoAtual = chave; montarChao(b); }
    if (Math.abs(azAlvo - az) > 0.001) { az += (azAlvo - az) * Math.min(1, dt * 7); camera(); }
    trocarGarra(partida.garra);
    for (const [c, o] of malhas) if (!m.corpos.includes(c) && !m.saidos.includes(c)) { grupoBrinq.remove(o); malhas.delete(c); }
    let ordem = 0;
    for (const c of m.corpos) {
      let o = malhas.get(c);
      if (!o) {
        const g = brinquedo(c.tipo, c.cor);
        for (const f of g.children) f.position.set(-c.off[0], -c.off[1], -c.off[2]);
        o = g; malhas.set(c, o); grupoBrinq.add(o);
      }
      const q = Math.max(0, 1 - (t - chuva - (ordem++ % 25) * 0.025) / 0.45);
      o.position.set(c.x, c.y + q * q * 9, c.z); o.quaternion.set(c.q[0], c.q[1], c.q[2], c.q[3]);
    }
    const h = partida.cabeca(), C = partida.carro;
    ponte.position.x = C.x; carro.position.set(C.x, 0, C.z);
    garra.position.set(h.x, h.y, h.z);
    const topo = V(C.x, H, C.z), liga = V(h.x, h.y + 0.55, h.z), d = liga.clone().sub(topo);
    cabo.position.copy(topo).addScaledVector(d, 0.5); cabo.scale.y = d.length(); cabo.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize());
    garra.quaternion.setFromUnitVectors(V(0, -1, 0), d);
    abrirGarra(garra, partida.aberta);
    // mira: pousa no brinquedo mais alto sob a garra
    const mira = partida.estado === 'mover' || partida.estado === 'descendo';
    anel.visible = mira;
    let y = 0.05;
    for (const c of m.corpos) for (const p of c.ps) if (!c.preso && Math.hypot(p.x - h.x, p.z - h.z) < Math.max(0.3, p.r * 0.85)) y = Math.max(y, p.y + p.r);
    anel.position.set(h.x, y + 0.05, h.z);
    anel.scale.setScalar(1 + Math.sin(t * 5) * 0.06);
    const de = h.y - 1.2;
    linha.forEach((p, i) => { const yy = de - i * 0.42; p.visible = mira && yy > y + 0.25; p.position.set(h.x, yy - ((t * 0.8) % 0.42), h.z); });
    const fase = Math.floor(t * 3);
    lampadas.forEach((l, i) => l.material.color.setScalar(1).multiply((i + fase) % 3 ? new T.Color('#b98a3a') : new T.Color('#fff2c0')));
    ren.render(cena, cam);
  }

  // retratos 3D para prateleira e cartões
  const fotos = new Map();
  function retrato(chave) {
    if (fotos.has(chave)) return fotos.get(chave);
    const s = new T.Scene(); s.environment = cena.environment;
    s.add(new T.HemisphereLight('#fff0dc', '#8a5a58', 0.4));
    const l = new T.DirectionalLight('#fff2dd', 1.5); l.position.set(-3, 5, 6); s.add(l);
    const g = new T.Group(); s.add(g);
    const [tipo, id] = chave.split(':');
    const add = (o, x = 0, y = 0, z = 0, ry = 0, e = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(e); g.add(o); return o; };
    const bq = (t, c, x, y, z, ry, e) => add(brinquedo(t, c), x, y, z, ry ?? (t === 'pato' ? -0.9 : -0.35), e);
    const solto = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); return add(m, x, y, z); };
    if (tipo === 'brinquedo') bq(id.split('.')[0], id.split('.')[1]);
    else if (tipo === 'garra') { const gm = modeloGarra(id); abrirGarra(gm, 0.7); add(gm, 0, 0.3, 0, -0.3); }
    else if (id === 'ima') { const t = solto(M.toro(0.55, 0.22, Math.PI), pl('#8a3b2c'), 0, 0.1, 0); t.rotation.z = 0; for (const k of [-1, 1]) solto(new T.CylinderGeometry(0.22, 0.22, 0.45, 20), cromo, k * 0.55, -0.12, 0); }
    else if (id === 'gelatina') { solto(M.caixaRedonda(1.2, 1, 1.2, 0.35), pl('#b98a3a', { transparent: true, opacity: 0.82, roughness: 0.08 }), 0, 0, 0).rotation.y = 0.6; }
    else if (id === 'galinha') bq('galinha', 'vermelho', 0, 0, 0, -0.5, 1.2);
    else if (id === 'patos') { bq('pato', 'amarelo', -0.5, -0.2, 0, -0.8, 0.85); bq('pato', 'amarelo', 0.5, 0.2, -0.4, -2.3, 0.85); }
    else if (id === 'arcoiris') ['#e8413c', '#ffc21f', '#6a9b62', '#4f82a8'].forEach((c, i) => solto(M.toro(0.95 - i * 0.18, 0.09, Math.PI), pl(c), 0, -0.35, 0));
    else if (id === 'firme') { barra(g, V(0, -0.8, 0), V(0, 0.9, 0), 0.16, cromo); for (const y of [-0.45, 0, 0.45]) solto(M.toro(0.42, 0.1), pl('#4f82a8'), 0, y, 0).rotation.x = Math.PI / 2; }
    else if (id === 'descida') { const gm = modeloGarra('classica'); abrirGarra(gm, 0.8); add(gm, -0.2, 0.4, 0, -0.3, 0.85); const am = pl('#6a9b62'); solto(M.caixaRedonda(0.7, 0.24, 0.24, 0.1), am, 0.6, -0.4, 0.5); solto(M.caixaRedonda(0.24, 0.7, 0.24, 0.1), am, 0.6, -0.4, 0.5); }
    else if (id === 'rampa') { solto(M.toro(0.75, 0.22), pl('#d9a441'), 0, 0, 0).rotation.x = 1.0; solto(new T.CircleGeometry(0.75, 32), new T.MeshBasicMaterial({ color: '#22332d' }), 0, 0, 0).rotation.x = -0.57; }
    else if (id === 'gigante') bq('ursao', 'amarelo', 0, 0, 0, -0.3, 0.7);
    else if (id === 'trio') { bq('sapo', 'verde', -0.6, -0.3, 0.2, 0.2, 0.7); bq('sapo', 'verde', 0.6, -0.3, 0.2, -0.3, 0.7); bq('sapo', 'verde', 0, 0.45, 0, 0, 0.7); }
    else if (id === 'estrelas') { bq('estrela', 'amarelo', -0.2, -0.1, 0, -0.2, 1); bq('estrela', 'rosa', 0.65, 0.55, -0.4, -0.3, 0.5); bq('estrela', 'azul', -0.65, 0.6, -0.4, 0.3, 0.4); }
    else if (id === 'cola') { solto(M.esfera(0.72, 28), pl('#f4649f', { roughness: 0.12 }), 0, 0, 0); solto(M.esfera(0.3), pl('#f4649f'), 0.6, -0.5, 0.2); }
    // enquadra
    const bb = new T.Box3().setFromObject(g), c = bb.getCenter(V()), r = bb.getSize(V()).length() / 2;
    const cf = new T.PerspectiveCamera(26, 1, 0.1, 100);
    cf.position.set(c.x, c.y + r * 1.25, c.z + r * 3.5); cf.lookAt(c);
    // desenha num canto da própria tela (mesmo tom do jogo), copia e redesenha a cena
    const lado = 160 / ren.getPixelRatio(), base = ren.domElement;
    ren.setViewport(0, 0, lado, lado); ren.setScissor(0, 0, lado, lado); ren.setScissorTest(true);
    ren.setClearColor(0, 0); ren.clear(); ren.render(s, cf);
    const cv = document.createElement('canvas'); cv.width = cv.height = 160;
    cv.getContext('2d').drawImage(base, 0, base.height - 160, 160, 160, 0, 0, 160, 160);
    ren.setScissorTest(false); ren.setViewport(0, 0, W, Hh); ren.render(cena, cam);
    const url = cv.toDataURL(); fotos.set(chave, url);
    return url;
  }

  // converte um arrasto na tela em deslocamento no chão, respeitando o giro da câmera
  function arrasto(dx, dy) {
    const k = 13 / Math.max(280, Math.min(W, Hh * 0.8)), c = Math.cos(az), s = Math.sin(az);
    return { x: (dx * c + dy * s * 1.4) * k, z: (-dx * s + dy * c * 1.4) * k };
  }

  return { criar, ajustar, quadro, retrato, arrasto, limparBrinquedos, chover(t) { chuva = t; }, lado(v) { azAlvo = v ? -1.05 : 0; }, get ren() { return ren; } };
})();
