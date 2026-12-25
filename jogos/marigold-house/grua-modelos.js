// Brinquedos e garras de formas arredondadas. Cada brinquedo vira no máximo duas malhas (plástico e metal) com cor por vértice.
const Modelos = (() => {
  'use strict';
  const T = THREE;
  const PALETA = { vermelho: '#c4533f', amarelo: '#e3ae45', azul: '#4f82a8', verde: '#6a9b62', rosa: '#d58b93' };
  const V = (x, y, z) => new T.Vector3(x, y, z);

  function caixaRedonda(w, h, d, r, seg = 6) {
    r = Math.min(r, w / 2, h / 2, d / 2);
    const g = new T.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, n = g.attributes.normal;
    const dentro = V(w / 2 - r, h / 2 - r, d / 2 - r), v = V(), c = V();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      c.set(Math.max(-dentro.x, Math.min(dentro.x, v.x)), Math.max(-dentro.y, Math.min(dentro.y, v.y)), Math.max(-dentro.z, Math.min(dentro.z, v.z)));
      v.sub(c).normalize(); n.setXYZ(i, v.x, v.y, v.z);
      v.multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z);
    }
    return g;
  }

  const esfera = (r, s = 20) => new T.SphereGeometry(r, s, Math.round(s * 0.75));
  const capsula = (r, l) => new T.CapsuleGeometry(r, l, 6, 14);
  const cone = (r, h) => new T.ConeGeometry(r, h, 18);
  const toro = (R, r, arco = Math.PI * 2) => new T.TorusGeometry(R, r, 12, 32, arco);

  // juntador de peças: p(geo, cor, {pos, esc, rot, metal})
  function montar() {
    const grupos = [[], []];
    const p = (geo, cor, o = {}) => {
      const m = new T.Matrix4(), e = o.esc ?? 1;
      const q = o.q || new T.Quaternion().setFromEuler(new T.Euler(...(o.rot || [0, 0, 0])));
      m.compose(V(...(o.pos || [0, 0, 0])), q, Array.isArray(e) ? V(...e) : V(e, e, e));
      geo.applyMatrix4(m);
      grupos[o.metal ? 1 : 0].push([geo, new T.Color(cor)]);
    };
    const fim = () => grupos.map((l) => {
      if (!l.length) return null;
      const pos = [], nor = [], cor = [], ind = []; let base = 0;
      for (const [g, c] of l) {
        const a = g.attributes.position, b = g.attributes.normal;
        for (let i = 0; i < a.count; i++) { pos.push(a.getX(i), a.getY(i), a.getZ(i)); nor.push(b.getX(i), b.getY(i), b.getZ(i)); cor.push(c.r, c.g, c.b); }
        if (g.index) for (let i = 0; i < g.index.count; i++) ind.push(g.index.getX(i) + base);
        else for (let i = 0; i < a.count; i++) ind.push(i + base);
        base += a.count; g.dispose();
      }
      const out = new T.BufferGeometry();
      out.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      out.setAttribute('color', new T.Float32BufferAttribute(cor, 3));
      out.setIndex(ind);
      return out;
    });
    return { p, fim };
  }

  function olhos(p, x, y, z, r = 0.085) {
    for (const s of [-1, 1]) {
      p(esfera(r, 14), '#1c1a22', { pos: [s * x, y, z] });
      p(esfera(r * 0.34, 8), '#ffffff', { pos: [s * x + r * 0.3, y + r * 0.4, z + r * 0.78] });
    }
  }
  const clarear = (cor, k) => '#' + new T.Color(cor).lerp(new T.Color('#ffffff'), k).getHexString();
  const escurecer = (cor, k) => '#' + new T.Color(cor).lerp(new T.Color('#000000'), k).getHexString();

  const FORMAS = {
    pato(p, c) { // de frente para +z; o corpo se alonga em x
      p(esfera(0.54, 28), c, { esc: [1.12, 0.9, 0.95] });
      p(esfera(0.4, 24), c, { pos: [0.26, 0.55, 0] });
      p(esfera(0.3), c, { pos: [-0.46, 0.08, 0], esc: [1.25, 0.8, 0.8], rot: [0, 0, -0.5] });
      for (const s of [-1, 1]) p(esfera(0.26), clarear(c, 0.18), { pos: [-0.08, 0.04, s * 0.45], esc: [1.25, 0.8, 0.42], rot: [0, 0, 0.25] });
      p(esfera(0.17), '#ff8a1e', { pos: [0.64, 0.49, 0], esc: [1.35, 0.55, 1.15] });
      p(esfera(0.13), '#f06f10', { pos: [0.6, 0.41, 0], esc: [1.2, 0.45, 1] });
      for (const s of [-1, 1]) { p(esfera(0.075, 12), '#1c1a22', { pos: [0.51, 0.66, s * 0.27] }); p(esfera(0.026, 8), '#fff', { pos: [0.555, 0.7, s * 0.325] }); }
    },
    urso(p, c, g = 1) {
      const e = (v) => v.map((x) => x * g), k = (r) => r * g;
      p(esfera(k(0.5), 28), c, { pos: e([0, -0.1, 0]), esc: [1, 1.05, 0.92] });
      p(esfera(k(0.34)), clarear(c, 0.55), { pos: e([0, -0.14, 0.26]), esc: [1, 1.1, 0.65] });
      p(esfera(k(0.45), 28), c, { pos: e([0, 0.6, 0]) });
      for (const s of [-1, 1]) {
        p(esfera(k(0.17)), c, { pos: e([s * 0.33, 0.96, 0]), esc: [1, 1, 0.65] });
        p(esfera(k(0.1)), clarear(c, 0.55), { pos: e([s * 0.33, 0.96, 0.08]), esc: [1, 1, 0.5] });
        p(capsula(k(0.15), k(0.24)), c, { pos: e([s * 0.47, 0.02, 0.14]), rot: [-0.5, 0, s * 0.85] });
        p(capsula(k(0.19), k(0.18)), c, { pos: e([s * 0.33, -0.48, 0.24]), rot: [-1.15, 0, s * 0.3] });
        p(esfera(k(0.12)), clarear(c, 0.55), { pos: e([s * 0.37, -0.52, 0.49]), esc: [1, 1, 0.4] });
        p(esfera(k(0.062), 12), '#1c1a22', { pos: e([s * 0.17, 0.72, 0.39]) });
        p(esfera(k(0.022), 8), '#fff', { pos: e([s * 0.17 + 0.02, 0.745, 0.445]) });
      }
      p(esfera(k(0.2)), clarear(c, 0.6), { pos: e([0, 0.51, 0.37]), esc: [1.1, 0.85, 0.75] });
      p(esfera(k(0.075)), '#2a1d22', { pos: e([0, 0.57, 0.52]), esc: [1.25, 0.85, 0.8] });
      p(toro(k(0.34), k(0.06)), '#ffffff', { pos: e([0, 0.27, 0]), rot: [Math.PI / 2, 0, 0] });
    },
    ursao(p, c) { FORMAS.urso(p, c, 1.62); p(toro(0.2, 0.08), '#ffc21f', { pos: [-0.2, 0.42, 0.66], metal: true }); p(toro(0.2, 0.08), '#ffc21f', { pos: [0.2, 0.42, 0.66], metal: true }); p(esfera(0.14), '#ffc21f', { pos: [0, 0.42, 0.7], metal: true }); },
    sapo(p, c) {
      p(esfera(0.55, 28), c, { esc: [1.14, 0.86, 1] });
      p(esfera(0.42, 24), clarear(c, 0.55), { pos: [0, -0.1, 0.17], esc: [1.05, 0.8, 0.95] });
      for (const s of [-1, 1]) {
        p(esfera(0.25), c, { pos: [s * 0.27, 0.42, 0.22] });
        p(esfera(0.17), '#ffffff', { pos: [s * 0.27, 0.47, 0.34] });
        p(esfera(0.085, 14), '#1c1a22', { pos: [s * 0.27, 0.48, 0.49] });
        p(esfera(0.028, 8), '#fff', { pos: [s * 0.27 + 0.03, 0.52, 0.562] });
        p(esfera(0.22), c, { pos: [s * 0.55, -0.3, 0.02], esc: [1, 0.8, 1.5] });
        p(esfera(0.13), c, { pos: [s * 0.3, -0.44, 0.45], esc: [1.3, 0.55, 1] });
        p(esfera(0.075), '#ff9db0', { pos: [s * 0.39, 0.12, 0.49], esc: [1.3, 0.8, 0.5] });
      }
      p(toro(0.24, 0.028, Math.PI), '#2a1d22', { pos: [0, 0.18, 0.56], rot: [0.12, 0, Math.PI] });
    },
    galinha(p, c) {
      const corpo = clarear(c, 0.72);
      p(esfera(0.54, 28), corpo, { pos: [0, 0, -0.05], esc: [1, 0.95, 1.06] });
      p(esfera(0.35, 24), corpo, { pos: [0, 0.55, 0.26] });
      for (let i = 0; i < 3; i++) p(esfera(0.1 - Math.abs(i - 1) * 0.015), c, { pos: [0, 0.89 - Math.abs(i - 1) * 0.03, 0.14 + i * 0.13] });
      p(cone(0.13, 0.26), '#ff9a1a', { pos: [0, 0.52, 0.66], rot: [Math.PI / 2, 0, 0] });
      p(esfera(0.08), c, { pos: [0, 0.37, 0.57], esc: [0.8, 1.35, 0.8] });
      olhos(p, 0.17, 0.66, 0.52, 0.062);
      for (let i = -1; i <= 1; i++) p(capsula(0.11, 0.3), c, { pos: [i * 0.16, 0.27 - Math.abs(i) * 0.05, -0.52], rot: [-0.65, 0, -i * 0.35] });
      for (const s of [-1, 1]) {
        p(esfera(0.28), c, { pos: [s * 0.46, 0.02, -0.08], esc: [0.45, 0.8, 1.2], rot: [0.25, 0, 0] });
        p(esfera(0.13), '#ff9a1a', { pos: [s * 0.22, -0.5, 0.22], esc: [1, 0.45, 1.35] });
      }
    },
    robo(p, c) {
      p(caixaRedonda(0.82, 0.62, 0.6, 0.16), c, { pos: [0, -0.14, 0] });
      p(caixaRedonda(0.66, 0.5, 0.54, 0.16), '#cfd8e6', { pos: [0, 0.48, 0], metal: true });
      p(caixaRedonda(0.5, 0.26, 0.1, 0.05, 4), '#1d2436', { pos: [0, 0.49, 0.27] });
      for (const s of [-1, 1]) {
        p(esfera(0.072, 12), '#7ff3ff', { pos: [s * 0.12, 0.49, 0.315], esc: [1, 1, 0.45] });
        p(esfera(0.11), '#cfd8e6', { pos: [s * 0.35, 0.48, 0], esc: [0.6, 1, 1], metal: true });
        p(capsula(0.11, 0.3), '#cfd8e6', { pos: [s * 0.52, -0.16, 0], rot: [0, 0, s * 0.3], metal: true });
        p(esfera(0.13), c, { pos: [s * 0.58, -0.38, 0] });
        p(caixaRedonda(0.28, 0.24, 0.42, 0.1, 4), '#cfd8e6', { pos: [s * 0.23, -0.52, 0.04], metal: true });
      }
      p(capsula(0.025, 0.18), '#cfd8e6', { pos: [0, 0.82, 0], metal: true });
      p(esfera(0.09), '#ff5148', { pos: [0, 0.98, 0] });
      for (let i = 0; i < 3; i++) p(esfera(0.06, 10), ['#ff5148', '#ffd23a', '#46d07a'][i], { pos: [-0.18 + i * 0.18, -0.1, 0.31], esc: [1, 1, 0.6] });
    },
    foguete(p, c) {
      const pts = [[0, -0.78], [0.26, -0.76], [0.38, -0.55], [0.43, -0.2], [0.42, 0.15], [0.34, 0.46], [0.2, 0.7], [0.07, 0.85], [0, 0.88]].map((a) => new T.Vector2(a[0], a[1]));
      p(new T.LatheGeometry(pts, 28), '#eef2fa', {});
      p(cone(0.27, 0.34), c, { pos: [0, 0.73, 0] });
      p(toro(0.38, 0.055), c, { pos: [0, -0.5, 0], rot: [Math.PI / 2, 0, 0] });
      p(toro(0.17, 0.05), '#d6dbe6', { pos: [0, 0.14, 0.4], metal: true });
      p(esfera(0.15), '#4fc3f7', { pos: [0, 0.14, 0.37], esc: [1, 1, 0.55] });
      p(esfera(0.04, 8), '#fff', { pos: [0.05, 0.19, 0.455] });
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + Math.PI / 2 + 1.05;
        p(esfera(0.3), c, { pos: [Math.cos(a) * 0.42, -0.55, Math.sin(a) * 0.42], esc: [0.62, 1.05, 0.2], rot: [0, -a, 0] });
      }
      p(new T.CylinderGeometry(0.2, 0.25, 0.14, 18), '#8b93a7', { pos: [0, -0.8, 0], metal: true });
    },
    estrela(p, c) {
      const s = new T.Shape();
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.37 : 0.72;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i) s.lineTo(x, y); else s.moveTo(x, y);
      }
      const g = new T.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.11, bevelSegments: 5 });
      g.translate(0, 0, -0.07);
      p(g, c, {});
      olhos(p, 0.13, 0.07, 0.22, 0.065);
      p(toro(0.09, 0.022, Math.PI), '#2a1d22', { pos: [0, -0.07, 0.225], rot: [0, 0, Math.PI] });
      for (const k of [-1, 1]) p(esfera(0.055), '#ff8fa6', { pos: [k * 0.24, -0.05, 0.2], esc: [1.3, 0.8, 0.45] });
    },
    rosquinha(p, c) {
      p(toro(0.46, 0.265), '#e3a45c', { rot: [Math.PI / 2, 0, 0] });
      p(toro(0.46, 0.245), c, { pos: [0, 0.085, 0], rot: [Math.PI / 2, 0, 0] });
      const cores = ['#ffffff', '#ffd23a', '#4fc3f7', '#7ddc6f', '#ff6f61'];
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2 + (i % 3) * 0.09, r = 0.46 + ((i * 7) % 5 - 2) * 0.05;
        p(capsula(0.022, 0.07), cores[i % 5], { pos: [Math.cos(a) * r, 0.33 - Math.abs(r - 0.46) * 0.25, Math.sin(a) * r], rot: [Math.PI / 2, 0, i * 1.7] });
      }
    },
    bola(p, c) {
      for (let i = 0; i < 6; i++) p(new T.SphereGeometry(0.62, 10, 22, (i / 6) * Math.PI * 2, Math.PI / 3), i % 2 ? '#f7f5ef' : c, {});
      for (const s of [-1, 1]) p(esfera(0.14), '#ffc21f', { pos: [0, s * 0.605, 0], esc: [1, 0.25, 1] });
    },
    polvo(p, c) {
      p(esfera(0.55, 28), c, { pos: [0, 0.22, 0], esc: [1, 1.06, 1] });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a);
        p(esfera(0.19), c, { pos: [x * 0.36, -0.22, z * 0.36] });
        p(esfera(0.15), c, { pos: [x * 0.56, -0.34, z * 0.56] });
        p(esfera(0.115), clarear(c, 0.25), { pos: [x * 0.7, -0.3, z * 0.7] });
      }
      olhos(p, 0.19, 0.3, 0.49, 0.09);
      p(toro(0.09, 0.028), escurecer(c, 0.55), { pos: [0, 0.09, 0.535] });
      for (let i = 0; i < 3; i++) p(esfera(0.08 - i * 0.015), clarear(c, 0.3), { pos: [-0.16 + i * 0.17, 0.74 - i * 0.02, 0.1], esc: [1, 0.35, 1] });
    },
  };

  const cache = new Map();
  function geometrias(tipo, cor) {
    const k = tipo + ':' + cor;
    if (!cache.has(k)) { const m = montar(); FORMAS[tipo](m.p, PALETA[cor]); cache.set(k, m.fim()); }
    return cache.get(k);
  }

  return { PALETA, caixaRedonda, esfera, capsula, cone, toro, montar, geometrias, clarear, escurecer };
})();
