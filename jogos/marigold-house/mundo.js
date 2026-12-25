// One 3D world for the house and its rooms: renderer, materials, models and the dirt that lives in the air of a room.
const Mundo = (() => {
  'use strict';
  const { lim } = Regras, V3 = (x, y, z) => new THREE.Vector3(x, y, z), $ = (s) => document.querySelector(s);
  let ren = null, cena = null, cam = null, sol = null, encher = null, W = 0, H = 0, dpr = 1, falhou = false; const TX = {}, tempo = { value: 0 };
  const cor = (h) => new THREE.Color(h).convertSRGBToLinear();
  const img = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });

  async function iniciar() {
    try { ren = new THREE.WebGLRenderer({ canvas: $('#mundo'), antialias: true, powerPreference: 'high-performance', alpha: false }); if (!ren.capabilities.isWebGL2) throw 0; } catch { falhou = true; return false; }
    ren.outputEncoding = THREE.sRGBEncoding; ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.02; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
    ren.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); Jogo.semGL?.(true); }); ren.domElement.addEventListener('webglcontextrestored', () => { Jogo.semGL?.(false); sujarSombra(); });
    cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(26, 1, 0.5, 90);
    sol = new THREE.DirectionalLight(cor('#ffd9a3'), 2.5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.018; sol.shadow.radius = 3.2; cena.add(sol, sol.target);
    encher = new THREE.DirectionalLight(cor('#ffe7d0'), 0.42); encher.position.set(0.5, 0.7, 1); cena.add(encher);
    await texturas(); ceu(); return true;
  }
  async function texturas() {
    const aniso = Math.min(4, ren.capabilities.getMaxAnisotropy()); await Promise.all(Object.entries(TEXTURAS).map(async ([n, src]) => { const t = new THREE.Texture(await img(src)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (!n.endsWith('N')) t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; TX[n] = t; }));
    // noise that eats the edge of the dirt: R = big stains, G = fine grain
    const n = 256, a = Motor.nuvem(n, 5, 5, 31).getContext('2d').getImageData(0, 0, n, n).data, b = Motor.nuvem(n, 32, 3, 8).getContext('2d').getImageData(0, 0, n, n).data, u = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { u[i * 4] = a[i * 4 + 3]; u[i * 4 + 1] = b[i * 4 + 3]; u[i * 4 + 3] = 255; }
    const r = new THREE.DataTexture(u, n, n); r.wrapS = r.wrapT = THREE.RepeatWrapping; r.magFilter = THREE.LinearFilter; r.minFilter = THREE.LinearMipmapLinearFilter; r.generateMipmaps = true; r.needsUpdate = true; TX.ruido = r;
  }
  /** soft warm box around everything: gives the light bounced from walls and a shine to china and brass */
  function ceu() {
    const c = new THREE.Scene(), g = new THREE.BoxGeometry(10, 10, 10), cs = ['#b98d66', '#d9a26b', '#fff3df', '#7d5b43', '#e9c79e', '#c79f7c'].map(cor); c.add(new THREE.Mesh(g, cs.map((k) => new THREE.MeshBasicMaterial({ color: k, side: THREE.BackSide }))));
    const p = (w, h, x, y, z, k, f) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: cor(k).multiplyScalar(f), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); c.add(m); }; p(3, 4, -4.6, 2, 1, '#ffe2b0', 7); p(5, 2.4, 1, 3.4, 4.6, '#fff0dc', 2.6); p(2.4, 3, 4.6, 1, 0, '#cfe0ee', 1.6);
    const pm = new THREE.PMREMGenerator(ren); cena.environment = pm.fromScene(c, 0.05).texture; pm.dispose();
  }

  // ---- materials. The colour of each thing is in its vertices, with the baked occlusion; the material only brings grain and shine.
  const BASE = {
    madeira: { map: 'madeira', normalMap: 'madeiraN', k: 1.3, roughness: 0.52, env: 0.75 }, pintado: { roughness: 0.55, env: 0.7 }, louca: { roughness: 0.16, env: 1.1 }, esmalte: { roughness: 0.24, env: 1 }, metal: { roughness: 0.3, metalness: 1, env: 1.35 }, tecido: { map: 'linho', normalMap: 'linhoN', k: 2.6, n: 1.6, roughness: 0.96, env: 0.8 }, trico: { map: 'trico', normalMap: 'tricoN', k: 3, n: 2.2, roughness: 1, env: 0.85 }, barro: { map: 'gesso', k: 2.5, roughness: 0.88 }, casca: { roughness: 0.5 },
    folha: { roughness: 0.62, lados: 1, folha: 1, env: 0.9 }, cupula: { map: 'linho', k: 2.4, roughness: 0.95, lados: 1 }, vime: { map: 'linho', normalMap: 'linhoN', k: 1.2, n: 2.5, roughness: 0.85 }, couro: { map: 'gesso', k: 3, roughness: 0.6 }, papelao: { map: 'gesso', k: 1.2, roughness: 0.95 }, borracha: { roughness: 0.6 }, espelho: { roughness: 0.04, metalness: 1, env: 1.6 }, vidro: { roughness: 0.05, transparente: 0.32, lados: 1, env: 1.6 },
    cortina: { map: 'linho', normalMap: 'linhoN', k: 2, n: 1.2, roughness: 1, lados: 1, folha: 1 }, colcha: { normalMap: 'waffleN', k: 3.2, n: 1.5, roughness: 0.95 }, tela: { roughness: 0.5 }, agua: { roughness: 0.1, brilha: 1 }, aguaLado: { roughness: 0.1, brilha: 1 }, globo: { roughness: 0.4 }, pelo: { roughness: 0.9, env: 0.95 }, parede: { map: 'gesso', normalMap: 'gessoN', k: 0.45, n: 1.2, roughness: 0.92 }, piso: { roughness: 0.48, env: 0.7 },
  };
  /** shared per room: where it stands, its size, and the dirt of each kind */
  const SEM = { uO: { value: V3(0, 0, 0) }, uSala: { value: V3(0, 0, 0) } };
  const PRE = `varying vec3 vMundo; uniform vec3 uO; uniform vec3 uSala; uniform float uTempo;
#ifdef SUJO
 precision highp sampler3D; uniform sampler3D uSujo; uniform sampler2D uRuido; uniform vec3 uMin; uniform vec3 uTam; uniform float uNivel; uniform float uBrilho; uniform vec3 uCorA; uniform vec3 uCorB; float sujeira=0.; float molhado=0.;
#endif
`;
  function material(base, sala = null, classe = '', extra = {}) {
    const b = BASE[base] || BASE.pintado, m = new THREE.MeshStandardMaterial({ vertexColors: extra.vertexColors ?? true, roughness: b.roughness, metalness: b.metalness || 0, side: b.lados ? THREE.DoubleSide : THREE.FrontSide, envMapIntensity: b.env ?? 0.85, transparent: !!b.transparente, opacity: b.transparente || 1, depthWrite: !b.transparente });
    for (const q of ['map', 'normalMap']) if (b[q] && !(extra.map && q === 'map')) { m[q] = b.k === 1 ? TX[b[q]] : escala(b[q], b.k); } if (b.n) m.normalScale.set(b.n, b.n); for (const q in extra) if (q !== 'vertexColors' && q !== 'k') m[q] = extra[q];
    if (b.brilha) { m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = 0.62; m.color = cor('#777'); }
    const u = sala || SEM, s = sala && classe && sala.sujo[classe]; m.defines = { ...m.defines }; if (sala) m.defines.SALA = 1; if (s) m.defines.SUJO = 1; if (b.folha) m.defines.TRANSLUZ = 1; if (classe === 'vidro') m.defines.VIDRACA = 1; m.userData.classe = classe;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { uO: u.uO, uSala: u.uSala, uTempo: tempo }); if (s) Object.assign(sh.uniforms, { uSujo: s.tex, uRuido: { value: TX.ruido }, uMin: s.min, uTam: s.tam, uNivel: s.nivel, uBrilho: s.brilho, uCorA: s.corA, uCorB: s.corB });
      sh.vertexShader = 'varying vec3 vMundo;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vec4 mu=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n mu=instanceMatrix*mu;\n#endif\n vMundo=(modelMatrix*mu).xyz;');
      sh.fragmentShader = PRE + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
#ifdef SALA
 { vec3 q=vMundo-uO; vec3 dq=vec3(uSala.x-abs(q.x),max(q.y,0.),q.z+uSala.z); float oc=(1.-.30*exp(-dq.x/.22))*(1.-.34*exp(-dq.y/.20))*(1.-.30*exp(-dq.z/.24)); diffuseColor.rgb*=vec3(oc,pow(oc,1.12),pow(oc,1.22)); }
#endif
#ifdef SUJO
 if(uNivel>.001){ vec3 q=vMundo-uO; vec3 c=(q-uMin)/uTam; vec2 vv=texture(uSujo,c).rg; vec3 an=abs(normalize(cross(dFdx(vMundo),dFdy(vMundo)))); vec2 pr=an.y>.6?q.xz:(an.x>.6?q.zy:q.xy); vec2 r1=texture2D(uRuido,pr*.42).rg; vec2 r2=texture2D(uRuido,pr*1.9+.37).rg; float ru=r1.r*.6+r2.r*.25+r2.g*.15;
  float quina=1.-smoothstep(0.,.5,min(q.y,min(uSala.x-abs(q.x),q.z+uSala.z)));
  sujeira=smoothstep(.30,.62,vv.r+(ru-.5)*.42)*uNivel; molhado=vv.g*(1.-sujeira); float grosso=clamp(.5+ru*.45+quina*.2,0.,.94); vec3 sj=mix(uCorA,uCorB,clamp(ru*1.25-.18+quina*.35,0.,1.)); diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.22*molhado),sj,sujeira*grosso);
 #ifdef VIDRACA
  diffuseColor.a=mix(diffuseColor.a,.93,sujeira*grosso);
 #endif
 }
#endif`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
#ifdef SUJO
 roughnessFactor=mix(roughnessFactor*(1.-.6*molhado),1.,sujeira);
#endif`).replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
#ifdef SUJO
 metalnessFactor*=1.-.9*sujeira;
#endif`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
#ifdef TRANSLUZ
 totalEmissiveRadiance+=diffuseColor.rgb*.07;
#endif
#ifdef SUJO
 totalEmissiveRadiance+=vec3(1.,.62,.16)*sujeira*uBrilho*(.34+.26*sin(uTempo*4.2));
#endif`);
    };
    m.customProgramCacheKey = () => 'mh' + JSON.stringify(m.defines); return m;
  }
  const escalas = {}; function escala(n, k) { return escalas[n + k] ||= (() => { const t = TX[n].clone(); t.repeat.set(k, k); t.needsUpdate = true; return t; })(); }

  // ---- models: geometry packed by the Blender script
  let bin = null; const geos = {};
  const buf = () => { if (!bin) { const s = atob(window.MODELOS_BIN), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); bin = u.buffer; window.MODELOS_BIN = ''; } return bin; };
  const LIN = Float32Array.from({ length: 256 }, (_, i) => Math.pow(i / 255, 2.2));
  const cores = (off, n) => { const c = new Uint8Array(buf(), off, n * 4), o = new Uint16Array(n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = LIN[c[i * 4 + j]] * 65535; return new THREE.BufferAttribute(o, 3, true); };
  function geo(g) {
    if (g.geo) return g.geo; const b = buf(), o = new THREE.BufferGeometry(), p = new Int16Array(b, g.p, g.n * 4), f = new Float32Array(g.n * 3), nn = new Int8Array(b, g.N, g.n * 4), n3 = new Float32Array(g.n * 3), k = g.e / 32767; for (let i = 0; i < g.n; i++) for (let j = 0; j < 3; j++) { f[i * 3 + j] = p[i * 4 + j] * k; n3[i * 3 + j] = nn[i * 4 + j] / 127; }
    const uv = new Uint16Array(b, g.U, g.n * 2), u = new Float32Array(g.n * 2); for (let i = 0; i < g.n; i++) { u[i * 2] = uv[i * 2] / 65535 * g.u[2] + g.u[0]; u[i * 2 + 1] = uv[i * 2 + 1] / 65535 * g.u[2] + g.u[1]; }
    o.setAttribute('position', new THREE.BufferAttribute(f, 3)); o.setAttribute('normal', new THREE.BufferAttribute(n3, 3)); o.setAttribute('uv', new THREE.BufferAttribute(u, 2)); o.setAttribute('color', cores(g.C, g.n)); o.setIndex(new THREE.BufferAttribute(new Uint16Array(b, g.i, g.t), 1)); return (g.geo = o);
  }
  /** mats(base) gives the material. Returns a Group whose children are the parts (name = part, at its pivot) */
  function modelo(nome, mats, { sombra = true } = {}) {
    const m = MODELOS[nome], G = new THREE.Group(); G.name = nome; G.partes = {}; const D = m.gira ? new THREE.Group() : G; if (m.gira) { D.rotation.z = m.gira; G.add(D); } for (const p of m.p) { const P = new THREE.Group(); P.position.set(...p.piv); P.name = p.n; for (const g of p.g) { const q = new THREE.Mesh(geo(g), mats(g.m, nome)); q.castShadow = sombra && !['vidro', 'agua', 'aguaLado'].includes(g.m); q.receiveShadow = true; q.userData.mat = g.m; P.add(q); } D.add(P); G.partes[p.n] = P; } if (sombra && m.a[1] > -0.01) { const c = contato(nome); if (c) G.add(c); G.contato = c; } return G;
  }
  /** the dark, blurred patch where a thing touches what it stands on, drawn from its own lowest triangles */
  const contatos = {}; function contato(nome) {
    if (OBJ[nome]?.tipo === 'parede') return null; const m = MODELOS[nome], alt = m.b[1] - m.a[1], lx = m.b[0] - m.a[0], lz = m.b[2] - m.a[2], fo = Math.min(0.14, Math.max(lx, lz) * 0.22 + 0.02), w = lx + fo * 2, d = lz + fo * 2;
    if (!contatos[nome]) {
      const n = 96, c = Motor.nova(n, n), g = c.getContext('2d'), k = Math.min(0.3, alt * 0.5); g.fillStyle = '#fff'; for (const p of m.p) for (const q of p.g) { if (q.m === 'vidro' || q.m === 'agua') continue; const P = new Int16Array(buf(), q.p, q.n * 4), I = new Uint16Array(buf(), q.i, q.t), e = q.e / 32767, X = (i) => (P[i * 4] * e + p.piv[0] - m.a[0] + fo) / w * n, Z = (i) => (P[i * 4 + 2] * e + p.piv[2] - m.a[2] + fo) / d * n; for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], s = I[i + 2], y = Math.min(P[a * 4 + 1], P[b * 4 + 1], P[s * 4 + 1]) * e + p.piv[1]; if (y > k) continue; g.globalAlpha = 0.9 * (1 - y / k) ** 2; g.beginPath(); g.moveTo(X(a), Z(a)); g.lineTo(X(b), Z(b)); g.lineTo(X(s), Z(s)); g.fill(); } }
      const o = Motor.nova(64, 64), h = o.getContext('2d'); h.imageSmoothingQuality = 'high'; h.globalAlpha = 1 / 9; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) h.drawImage(c, 0, 0, n, n, i * 2.4, j * 2.4, 64, 64); const f = Motor.nova(64, 64), l = f.getContext('2d'); l.globalAlpha = 1 / 5; for (const [i, j] of [[0, 0], [2, 1], [-2, -1], [1, -2], [-1, 2]]) l.drawImage(o, i, j); contatos[nome] = new THREE.CanvasTexture(f);
    }
    const q = new THREE.Mesh(contato.g ||= new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1a0d08, map: contatos[nome], transparent: true, depthWrite: false, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false })); q.material.map.encoding = THREE.LinearEncoding; q.scale.set(w, 1, d); q.position.set((m.a[0] + m.b[0]) / 2, 0.006, (m.a[2] + m.b[2]) / 2); q.renderOrder = 1; q.name = 'contato'; q.userData.solta = 1; q.raycast = () => {}; return q;
  }

  // ---- dirt: a coarse 3D block of values around the room. Any surface inside it is dirty where the block says so.
  const VOX = 0.06, LIMPO = 30; // below LIMPO the shader shows no dirt at all: clean for the count = clean for the eye
  function novaSujeira(min, max, corA, corB) {
    const n = [0, 1, 2].map((i) => Math.max(2, Math.round((max[i] - min[i]) / VOX))), N = n[0] * n[1] * n[2], d = new Uint8Array(N * 2), t = new THREE.Data3DTexture(d, ...n); t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; for (let i = 0; i < N; i++) d[i * 2] = 255; t.needsUpdate = true;
    const s = { n, N, d, t, tex: { value: t }, min: { value: V3(...min) }, tam: { value: V3(...max).sub(V3(...min)) }, nivel: { value: 1 }, brilho: { value: 0 }, corA: { value: cor(corA) }, corB: { value: cor(corB) }, alvo: null, total: 0, limpos: 0, molha: 0 };
    s.idx = (x, y, z) => { const i = Math.floor((x - min[0]) / s.tam.value.x * n[0]), j = Math.floor((y - min[1]) / s.tam.value.y * n[1]), k = Math.floor((z - min[2]) / s.tam.value.z * n[2]); return i < 0 || j < 0 || k < 0 || i >= n[0] || j >= n[1] || k >= n[2] ? -1 : (k * n[1] + j) * n[0] + i; };
    s.pos = (i) => [min[0] + (i % n[0] + 0.5) / n[0] * s.tam.value.x, min[1] + (((i / n[0]) | 0) % n[1] + 0.5) / n[1] * s.tam.value.y, min[2] + (((i / n[0] / n[1]) | 0) + 0.5) / n[2] * s.tam.value.z];
    /** which cells are really seen, so they count */
    s.contar = () => { s.total = s.limpos = 0; if (s.alvo) for (let i = 0; i < N; i++) if (s.alvo[i]) { s.total += s.alvo[i]; if (d[i * 2] < LIMPO) s.limpos += s.alvo[i]; } };
    /** rubs a ball of radius r at p, longer along dir; returns how many seen cells became clean */
    s.passar = (p, r, forca, eixo, fino = 1) => {
      const q = [p.x, p.y, p.z], a = [0, 1, 2].map((i) => Math.max(0, Math.floor((q[i] - r - min[i]) / VOX) - 1)), b = [0, 1, 2].map((i) => Math.min(n[i] - 1, Math.ceil((q[i] + r - min[i]) / VOX) + 1)), T = s.tam.value; let novos = 0;
      for (let k = a[2]; k <= b[2]; k++) for (let j = a[1]; j <= b[1]; j++) for (let i = a[0]; i <= b[0]; i++) { let x = min[0] + (i + 0.5) / n[0] * T.x - q[0], y = min[1] + (j + 0.5) / n[1] * T.y - q[1], z = min[2] + (k + 0.5) / n[2] * T.z - q[2], e = (x * x + y * y + z * z); if (eixo && fino < 1) { const l = x * eixo.x + y * eixo.y + z * eixo.z; e += l * l * (1 / (fino * fino) - 1); } e = Math.sqrt(e) / r; if (e >= 1) continue; const c = ((k * n[1] + j) * n[0] + i), o = c * 2, v = d[o], f = Math.min(1, (1 - e) * 2.4) * forca * 255, w = Math.max(0, v - f); if (v >= LIMPO && w < LIMPO && s.alvo?.[c]) { novos++; s.limpos += s.alvo[c]; } d[o] = w; if (v > 60 || d[o + 1] < 200) d[o + 1] = Math.max(d[o + 1], Math.min(255, 255 * (1 - e) * 2)); }
      t.needsUpdate = true; s.molha = 1; return novos;
    };
    s.secar = (dt) => { if (s.molha <= 0) return; s.resto = (s.resto || 0) + dt; if (s.resto < 0.05) return; const f = Math.exp(-s.resto * 1.3); s.resto = 0; let m = 0; for (let i = 1; i < N * 2; i += 2) if (d[i]) { d[i] = d[i] * f; if (d[i] > m) m = d[i]; } if (m < 3) s.molha = 0; t.needsUpdate = true; };
    s.parte = () => (s.total ? s.limpos / s.total : 1);
    s.texto = () => { if (!s.alvo) return ''; let o = '', c = 0, b = 0; for (let i = 0; i < N; i += 1) if (s.alvo[i]) { if (d[i * 2] < LIMPO) c |= 1 << b; if (++b === 6) { o += String.fromCharCode(48 + c); c = b = 0; } } return `${s.total}:${o}${b ? String.fromCharCode(48 + c) : ''}`; };
    s.ler = (x) => { const [T, q] = [parseInt(x), x.slice(x.indexOf(':') + 1)]; if (T !== s.total) return false; let k = 0; for (let i = 0; i < N; i++) if (s.alvo[i]) { if ((q.charCodeAt((k / 6) | 0) - 48) >> (k % 6) & 1) d[i * 2] = 0; k++; } t.needsUpdate = true; s.contar(); return true; };
    return s;
  }
  /** draws the room once with every surface painted as its own cell number: what the player can see is what has to be cleaned */
  function marcarVistos(grupo, sujos, camera, w = 200) {
    // the default 16 bit depth is too coarse for a 2 cm rug on the floor: whole bands of it were never asked for
    const h = Math.round(w * H / W), fd = new THREE.DepthTexture(w, h, THREE.UnsignedIntType), alvo = new THREE.WebGLRenderTarget(w, h, { depthTexture: fd, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), ids = Object.keys(sujos), trocas = [], esc = []; const MA = {};
    for (const [k, c] of ids.entries()) { const s = sujos[c]; MA[c] = [THREE.FrontSide, THREE.DoubleSide].map((lado) => new THREE.ShaderMaterial({ side: lado, uniforms: { uMin: s.min, uTam: s.tam, uO: { value: grupo.position }, n: { value: V3(...s.n) }, id: { value: (k + 1) / 255 } }, vertexShader: 'varying vec3 v;void main(){vec4 m=modelMatrix*vec4(position,1.);v=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}', fragmentShader: 'varying vec3 v;uniform vec3 uMin,uTam,uO,n;uniform float id;void main(){vec3 c=(v-uO-uMin)/uTam;if(any(lessThan(c,vec3(0.)))||any(greaterThanEqual(c,vec3(1.)))){gl_FragColor=vec4(0.);return;}gl_FragColor=vec4((floor(c*n)+.5)/255.,id);}', blending: THREE.NoBlending })); }
    const preto = [THREE.FrontSide, THREE.DoubleSide].map((lado) => new THREE.ShaderMaterial({ side: lado, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);}', blending: THREE.NoBlending }));
    grupo.traverse((o) => { if (o.isPoints && o.visible) { o.visible = false; esc.push(o); } if (!o.isMesh) return; if (o.userData.solta || o.isInstancedMesh) { if (o.visible) { o.visible = false; esc.push(o); } return; } if (Array.isArray(o.material)) { trocas.push([o, o.material]); o.material = o.material.map(() => preto[0]); return; } const c = o.material.userData?.classe, d = o.material.side === THREE.DoubleSide ? 1 : 0; trocas.push([o, o.material]); o.material = c && MA[c] && o.material.defines.SUJO ? MA[c][d] : preto[d]; });
    const cor0 = ren.getClearColor(new THREE.Color()).clone(), a0 = ren.getClearAlpha(), fundo = cena.background, out = [...cena.children].filter((o) => o !== grupo && o.visible); out.forEach((o) => (o.visible = false)); cena.background = null; ren.setClearColor(0, 0); ren.setRenderTarget(alvo); ren.clear(); ren.render(cena, camera); const px = new Uint8Array(w * h * 4); ren.readRenderTargetPixels(alvo, 0, 0, w, h, px); ren.setRenderTarget(null); ren.setClearColor(cor0, a0); cena.background = fundo; out.forEach((o) => (o.visible = true));
    trocas.forEach(([o, m]) => (o.material = m)); esc.forEach((o) => (o.visible = true)); fd.dispose(); alvo.dispose(); for (const c of ids) sujos[c].alvo = new Uint16Array(sujos[c].N); const vistos = [];
    for (let i = 0; i < w * h; i++) { const c = ids[px[i * 4 + 3] - 1]; if (!c) continue; const s = sujos[c], k = (px[i * 4 + 2] * s.n[1] + px[i * 4 + 1]) * s.n[0] + px[i * 4]; if (k < s.N) { s.alvo[k]++; vistos.push([(i % w + 0.5) / w, 1 - ((i / w | 0) + 0.5) / h, c]); } }
    for (const c of ids) sujos[c].contar(); return vistos;
  }
  let sombraSuja = true; const sujarSombra = () => { sombraSuja = true; };
  function medir() { const r = $('#mundo').getBoundingClientRect(); if (!r.width || !ren) return false; W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, medir.max || 2); ren.setPixelRatio(dpr); ren.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); return true; }
  /** points the sun at a box: centre and half size */
  function focar(c, r, tam = 2048) { const S = V3(...Regras.SOL).normalize(); sol.target.position.copy(c); sol.position.copy(c).addScaledVector(S, r * 2.5); const k = sol.shadow.camera; k.left = k.bottom = -r; k.right = k.top = r; k.near = 0.1; k.far = r * 5; k.updateProjectionMatrix(); sol.shadow.bias = -0.00025 * r; sol.shadow.normalBias = 0.006 * r; if (sol.shadow.mapSize.x !== tam) { sol.shadow.mapSize.set(tam, tam); sol.shadow.map?.dispose(); sol.shadow.map = null; } sujarSombra(); }
  function desenhar() { if (!ren) return; if (sombraSuja) { ren.shadowMap.needsUpdate = true; sombraSuja = false; } ren.render(cena, cam); }
  const raio = new THREE.Raycaster(); const mira = (px, py) => { raio.setFromCamera({ x: px / W * 2 - 1, y: 1 - py / H * 2 }, cam); return raio; };
  const naTela = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  return { iniciar, medir, desenhar, focar, sujarSombra, material, escala, modelo, geo, buf, cores, contato, novaSujeira, marcarVistos, mira, naTela, cor, img, TX, V3, tempo, get cena() { return cena; }, get cam() { return cam; }, get ren() { return ren; }, get sol() { return sol; }, get encher() { return encher; }, get W() { return W; }, get H() { return H; }, get falhou() { return falhou; } };
})();
