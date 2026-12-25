// The fish tank: solid fish in real depth, three planes of plants, light from above. No numbers to look after.
const Aquario = (() => {
  'use strict';
  const V3 = THREE.Vector3, $ = (s) => document.querySelector(s), { t } = Comum, lim = (v, a, b) => Math.max(a, Math.min(b, v)), R = Math.random;
  const ESP = {
    neon: { img: 'tetra-sol', n: 9, L: 1.05, v: 0.6, gordo: 0.62, cardume: 1, corpo: [[0, .52, .6], [.05, .42, .68], [.12, .34, .77], [.22, .27, .82], [.35, .24, .84], [.5, .25, .84], [.6, .31, .79], [.7, .4, .7], [.8, .44, .63]] },
    guppy: { img: 'guppy', n: 4, L: 1.0, v: 0.5, gordo: 0.55, corpo: [[0, .36, .42], [.06, .32, .56], [.15, .25, .66], [.3, .23, .68], [.45, .27, .62], [.6, .35, .6], [.68, .37, .58]] },
    kinguio: { img: 'dourado-astra', n: 2, L: 1.8, v: 0.6, gordo: 0.66, corpo: [[0, .47, .52], [.04, .4, .57], [.1, .33, .63], [.2, .26, .7], [.3, .225, .72], [.4, .24, .715], [.5, .3, .62], [.58, .365, .52], [.62, .37, .49]],
      outro: { img: 'dourado-luna', corpo: [[0, .45, .54], [.05, .38, .6], [.12, .31, .67], [.2, .26, .7], [.3, .225, .715], [.4, .235, .715], [.5, .29, .66], [.6, .37, .57], [.66, .395, .525]] } },
    betta: { img: 'betta', n: 1, L: 1.8, v: 0.45, gordo: 0.62, corpo: [[0, .43, .47], [.06, .34, .58], [.18, .28, .62], [.35, .28, .62], [.5, .35, .57], [.65, .37, .55]] },
    acara: { img: 'acara-bandeira', n: 2, L: 1.6, v: 0.5, gordo: 0.24, corpo: [[0, .41, .43], [.06, .35, .52], [.15, .3, .6], [.3, .23, .68], [.5, .22, .7], [.62, .36, .6], [.75, .44, .55]] },
    disco: { img: 'v-disco', n: 2, L: 1.7, v: 0.5, gordo: 0.26, corpo: [[0, .5, .56], [.08, .38, .65], [.2, .22, .77], [.35, .17, .82], [.5, .22, .82], [.62, .36, .67], [.77, .44, .59]] },
  };
  const AGUA = 'vec3(0.27,0.50,0.47)';
  let ren = null, cena, cam, peixes = [], comida = [], bolhas, B = { x: 5, y: 2.4 }, tex = {}, geos = {}, tempo = 0, aberto = false, laco = 0, antes = 0, W = 0, H = 0, fase = null, tab = [], alvo = new V3(), alvoT = 0, plantas = [], fundo, chao, comeu = 0, uni = { t: { value: 0 } }, carregado = null;
  const FOG = `float longe(float z){ return clamp((1.6 - z)/6.4, 0.0, 1.0); }`;
  function materialPeixe(tx) {
    return new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { map: { value: tx }, fase: { value: 0 }, amp: { value: 1 }, curva: { value: 0 }, t: uni.t },
      vertexShader: `uniform float fase, amp, curva; attribute float cu; varying vec2 vU; varying vec3 vN; varying float vZ; varying vec3 vP;
        void main(){ vU=uv; vec3 p=position; float a=(0.012+0.13*cu*cu)*amp; p.z += sin(cu*4.6 - fase)*a + curva*cu*cu*0.42; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(p,1.0); vZ=w.z; vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform sampler2D map; uniform float t; varying vec2 vU; varying vec3 vN; varying float vZ; varying vec3 vP; ${FOG}
        void main(){ float l=longe(vZ); vec4 c=texture2D(map, vU, l*2.6-0.4); if(c.a<0.35) discard; c.rgb/=max(c.a,0.001); vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float cima=0.5+0.5*n.y; float lado=0.5+0.5*n.z;
          float ca=0.5+0.5*sin(vP.x*3.1+t*1.3+sin(vP.z*2.0+t))*sin(vP.y*1.3-t*0.7); vec3 k=c.rgb*(0.52+0.42*cima+0.2*lado+0.13*ca*cima); k=mix(vec3(dot(k,vec3(0.3,0.6,0.1))),k,0.86); k=mix(k,${AGUA}*0.92,l*0.74+0.05); gl_FragColor=vec4(k, smoothstep(0.35,0.7,c.a)*(1.0-l*0.12)); }` });
  }
  /** a body with thickness from a side picture: two mirrored skins that bulge along the measured outline and meet at the fins */
  function geometria(e, prop) {
    const NU = 30, NV = 14, pos = [], uv = [], cu = [], idx = [], p = e.corpo, meio = (u) => { let i = 0; while (i < p.length - 2 && p[i + 1][0] < u) i++; const a = p[i], b = p[i + 1], f = lim((u - a[0]) / (b[0] - a[0]), 0, 1), s = f * f * (3 - 2 * f); return [a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s]; }, fim = p[p.length - 1][0];
    for (const l of [1, -1]) { const base = pos.length / 3; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const u = i / NU, v = j / NV; let z = 0.004; if (u <= fim + 0.05) { const [a, b] = meio(u), c = (a + b) / 2, h = (b - a) / 2, q = (v - c) / h, some = lim((fim + 0.05 - u) / 0.25, 0, 1); if (Math.abs(q) < 1) z += h * prop * e.gordo * Math.sqrt(1 - q * q) * some; } pos.push(0.5 - u, (0.5 - v) * prop, z * l); uv.push(u, 1 - v); cu.push(u); } for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = base + i * (NV + 1) + j, b = a + NV + 1; if (l > 0) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('cu', new THREE.Float32BufferAttribute(cu, 1)); g.setIndex(idx); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (Math.sign(n.getZ(i)) !== Math.sign(pos[i * 3 + 2])) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); return g;
  }
  async function textura(n) { if (tex[n]) return tex[n]; const i = await Vivos.pega('a/' + n), c = Vivos.nova(512, 256); c.getContext('2d').drawImage(i, 0, 0, 512, 256); const x = new THREE.CanvasTexture(c); x.premultiplyAlpha = true; x.minFilter = THREE.LinearMipmapLinearFilter; x.anisotropy = 4; x.prop = i.height / i.width; return (tex[n] = x); }
  async function montar() {
    ren = new THREE.WebGLRenderer({ canvas: $('#tanque'), antialias: true, alpha: false }); ren.outputEncoding = THREE.LinearEncoding; cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(34, 1, 0.5, 60); await Promise.all(Object.values(ESP).flatMap((e) => [e, e.outro].filter(Boolean)).map((e) => textura(e.img)));
    for (const k in ESP) { geos[k] = geometria(ESP[k], tex[ESP[k].img].prop); if (ESP[k].outro) geos[k + 2] = geometria({ ...ESP[k], ...ESP[k].outro }, tex[ESP[k].outro.img].prop); }
    fundo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ depthWrite: false, uniforms: { t: uni.t }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: `uniform float t; varying vec2 u; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ vec3 c=mix(vec3(0.19,0.36,0.33),vec3(0.52,0.72,0.64),pow(u.y,1.25)); float pin=n(u*vec2(26.0,9.0))*0.6+n(u*vec2(70.0,22.0))*0.4; c*=0.94+0.12*pin; float x=u.x*7.0+(1.0-u.y)*1.3; float r=n(vec2(x*1.5+t*0.12,t*0.05))*n(vec2(x*3.1-t*0.16,3.0)); c+=vec3(0.95,0.97,0.78)*smoothstep(0.2,0.62,r)*0.3*pow(u.y,1.4); c+=vec3(0.75,0.85,0.75)*smoothstep(0.955+0.01*sin(u.x*30.0+t*1.6),1.0,u.y)*0.5; gl_FragColor=vec4(c,1.0); }` })); fundo.renderOrder = -10; cena.add(fundo);
    chao = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 40, 12), new THREE.ShaderMaterial({ uniforms: { t: uni.t }, vertexShader: 'varying vec3 w; void main(){ vec3 p=position; vec4 q=modelMatrix*vec4(p,1.0); q.y+=0.14*sin(q.x*0.9+q.z*0.7)+0.09*sin(q.x*2.1-q.z); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader: `uniform float t; varying vec3 w; ${FOG} float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ vec2 p=w.xz; vec3 c=mix(vec3(0.70,0.60,0.42),vec3(0.86,0.78,0.58),n(p*3.0)); c*=0.86+0.24*n(p*24.0); c=mix(c,vec3(0.45,0.37,0.27),step(0.86,n(p*13.0+4.0))*0.5); vec2 q=p*1.7; float a=0.0; for(int i=0;i<3;i++){ float fi=float(i); q+=vec2(sin(q.y*1.7+t*0.6+fi),cos(q.x*1.5-t*0.5+fi*2.0))*0.6; a+=abs(sin(q.x*1.3+q.y)); } c+=vec3(0.9,0.95,0.75)*pow(1.0-a/3.0,3.0)*0.6; float l=longe(w.z); c=mix(c,${AGUA}*0.9,l*0.72); gl_FragColor=vec4(c,1.0); }` })); chao.rotation.x = -Math.PI / 2; cena.add(chao);
    // plants, wood and stones: the same modelled geometry as the rooms, seen through water
    const agua3 = (s, f) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexColors: true, uniforms: { t: uni.t, s: { value: s }, f: { value: f } }, vertexShader: 'uniform float t,s,f; varying vec3 c,n,w; void main(){ c=pow(color,vec3(0.4545)); vec3 p=position; float y=max(p.y,0.0); p.x+=s*y*y*(sin(t*0.8+f+y*1.8)+0.4*sin(t*1.7+f*2.0+p.x*3.0)); p.z+=s*0.5*y*y*sin(t*0.6+f*1.7+y); vec4 q=modelMatrix*vec4(p,1.0); w=q.xyz; n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader: `uniform float t; varying vec3 c,n,w; ${FOG} void main(){ vec3 m=normalize(n); if(!gl_FrontFacing) m=-m; float l=longe(w.z); float ca=0.5+0.5*sin(w.x*3.1+t*1.3+sin(w.z*2.0+t))*sin(w.y*1.3-t*0.7); float cima=0.5+0.5*m.y; vec3 k=c*(0.46+0.5*cima+0.22*max(m.z,0.0)+0.22*ca*cima); k=mix(k,${AGUA}*0.9,l*0.72+0.05); gl_FragColor=vec4(k,1.0); }` });
    const jardim = [['aq_tronco', -0.45, -2.1, 2.2, 0.3], ['aq_valis', -0.9, -3.2, 4.1, 1], ['aq_valis', 0.72, -3.4, 4.4, 2.4], ['aq_valis', 0.42, -3.6, 3.4, 4], ['aq_espada', 0.08, -3.1, 2.3, 0.5], ['aq_espada', -0.72, -1.3, 1.5, 2], ['aq_verm', 0.5, -2, 2.2, 1], ['aq_verm', 0.68, -2.4, 1.6, 3], ['aq_pedras', 0.8, -0.8, 1.05, -0.4], ['aq_vaso', 0.1, -0.7, 0.95, 0.5], ['aq_pedras', -0.86, 0.3, 0.62, 2.2], ['aq_espada', 0.98, 0.35, 1.15, 1]];
    for (const [n, x, z, h, ry] of jardim) { const M = MODELOS[n], duro = /pedras|tronco|vaso/.test(n), mt = agua3(duro ? 0 : 0.1, x * 9), G = Mundo.modelo(n, () => mt, { sombra: false }); G.rotation.y = ry; G.fx = x; G.position.z = z; G.e = h / (M.b[1] - M.a[1]); plantas.push(G); cena.add(G); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 26 * 3 }, () => 0), 3)); const bc = Vivos.nova(64, 64), q = bc.getContext('2d'); q.strokeStyle = 'rgba(235,255,250,.75)'; q.lineWidth = 4; q.beginPath(); q.arc(32, 32, 24, 0, 7); q.stroke(); q.fillStyle = 'rgba(220,250,240,.16)'; q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(23, 22, 6, 0, 7); q.fill(); bolhas = new THREE.Points(bg, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(bc), size: 0.17, transparent: true, depthWrite: false })); bolhas.v = Array.from({ length: 26 }, () => ({ x: 0, y: 99, z: 0, v: 1, e: R() * 9 })); bolhas.frustumCulled = false; cena.add(bolhas);
    recomecar();
  }
  let perolas;
  function medir(w, h, pr) { W = w; H = h; ren.setPixelRatio(pr); ren.setSize(w, h, false); const a = w / h; cam.aspect = a; B.y = a > 1 ? 2.35 : 3.6; B.x = B.y * a; const d = B.y / Math.tan(17 * Math.PI / 180); cam.position.set(0, 0.35, d + 0.6); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); fundo.position.z = -5; const e = (d + 5.6) / d; fundo.scale.set(B.x * 2 * e * 1.15, B.y * 2 * e * 1.12, 1); chao.position.set(0, -B.y + 0.1, -1.6); chao.scale.set(B.x * 3.4, 6.8, 1); if (!perolas) {
      perolas = new THREE.Group();
      const geo = new THREE.SphereGeometry(.085,16,12);
      for (let i=0;i<9;i++) {
        const bola = new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:[0xf3dab2,0xc7dfda,0xe6b4aa][i%3]}));
        bola.position.set(.16*(i-4),.07*Math.sin(i*.8),i%2*.11);
        perolas.add(bola);
      }
      cena.add(perolas);
    }
    perolas.visible = !!Jogo.d.compras.perolas;
    perolas.position.set((Jogo.d.perolaX??.2)*B.x,-B.y+.26,.5);
    for (const p of plantas) { const c = a > 1 ? 1 : 0.86; p.position.x = p.fx * B.x * (1 - p.position.z * 0.06); p.scale.setScalar(c * p.e); p.position.y = -B.y + 0.1 + 0.14 * Math.sin(p.position.x * 0.9 + p.position.z * 0.7) + 0.09 * Math.sin(p.position.x * 2.1 - p.position.z) - 0.04; } }
  function criar(k, cai, so = 0) { const e = ESP[k], mat = materialPeixe(tex[e.img]), novos = Jogo.d.filhotes.filter((f) => f === k).length; for (let i = so ? e.n + novos - 1 : 0; i < e.n + novos; i++) { const par = e.outro && i % 2, m = new THREE.Mesh(geos[par ? k + 2 : k], i ? materialPeixe(tex[(par ? e.outro : e).img]) : mat), esc = e.L * (i >= e.n ? 0.42 : 0.85 + R() * 0.3); m.scale.setScalar(esc); m.rotation.order = 'YZX'; const p = { k, e, m, esc, x: (R() * 1.4 - 0.7) * B.x, y: 0, z: -2.6 + R() * 2.8, faixa: ((i + 0.5) / (e.n + novos) + Object.keys(ESP).indexOf(k) * 0.37) % 1, dir: R() < 0.5 ? 1 : -1, vira: 0, tilt: 0, lugar: [(R() - 0.5) * 2.2, ((i * 0.618) % 1 - 0.5) * 1.7, (R() - 0.5) * 1.6], th: 0, dth: 0, v: e.v, vy: 0, fase: R() * 6, amp: 0.6, curva: 0, ciclo: R() * 2, alvo: null, prox: 0, pos: 0, cai: 0 }; p.th = p.dir > 0 ? 0 : Math.PI; p.y = e.cardume ? alvo.y + p.lugar[1] : faixaY(p.faixa); if (cai) { p.x = (R() - 0.5) * 1.2; p.y = B.y + 0.3 + R() * 0.9; p.z = -0.8 + R() * 0.8; p.cai = 0.9 + R() * 0.5; p.vy = -1.9 - R() * 0.7; } peixes.push(p); cena.add(m); } }
  function tirar(k) { peixes = peixes.filter((p) => { if (p.k !== k) return true; cena.remove(p.m); p.m.material.dispose(); return false; }); }
  function recomecar() { if (!cena) return; for (const k in ESP) { tirar(k); if (Jogo.d.peixes[k]) criar(k); } }
  // How a fish moves: it always looks along the glass, left or right, and only passes through the front view while it turns.
  // Going up or down is a slow slant of a few degrees, never a dive. Every fish keeps to its own height, so the whole tank is alive.
  const TETO = 0.8, PISO = -0.52, faixaY = (f) => (PISO + (TETO - PISO) * f) * B.y, INCL = 0.2;
  function comeu1(c) { c.y = -99; comeu++; Som.toca('plop', { v: aberto ? 0.13 : 0.02, tom: 1.5 + R() * 0.5 }); if (comeu === 3 && aberto) { const bebe = Cuidado.comer(Jogo.d); if (bebe) { criar(bebe, false, 1); Som.pronto(); Jogo.dica(t('filhote'), 5000); } Jogo.guardar(); } if (comeu === 3 && fase) { const q = fase; fase = null; Jogo.terminou(q); setTimeout(() => { Som.pronto(); if (aberto) barra(); }, 900); } }
  let gesto=null, chamar=null, ultimaComida=-5000;
  function nadar(p, dt) {
    const e = p.e; if (p.cai > 0) { p.cai -= dt; p.vy += (0 - p.vy) * dt * 2.2; p.y += p.vy * dt; p.fase += dt * 11; p.amp = 0.8; p.tilt += (0 - p.tilt) * dt * 3; pintar(p); return; }
    let ax, ay, az, corre = 1, bx = 0, by = 0, bz = 0; let c = null, dc = 7; for (const k of comida) { if (k.y < PISO * B.y) continue; const d = Math.hypot(k.x - p.x, k.y - p.y, (k.z - p.z) * 0.6); if (d < dc) { dc = d; c = k; } }
    if (chamar && performance.now()<chamar.ate && (chamar.k===p.k || !chamar.k)) {
      c=null; ax=chamar.x+.36*Math.cos(p.fase); ay=chamar.y+.22*Math.sin(p.fase); az=0; corre=1.65;
    } else if (c) { ax = c.x; ay = c.y; az = c.z; corre = 1.9; const boca = p.esc * 0.42 * Math.cos(p.th); if (Math.hypot(c.x - p.x - boca, c.y - p.y, (c.z - p.z) * 0.3) < 0.26 + p.esc * 0.12) comeu1(c); }
    else if (e.cardume) { // the school shares one goal; each keeps its seat in it
      ax = alvo.x + p.lugar[0]; ay = alvo.y + p.lugar[1]; az = alvo.z + p.lugar[2]; for (const o of peixes) if (o.k === p.k && o !== p) { const X = o.x - p.x, Y = o.y - p.y, Z = o.z - p.z, d = Math.hypot(X * 0.7, Y * 1.5, Z) + 1e-3; if (d < 0.85) { const q = (0.85 - d) / d; bx -= X * q; by -= Y * q * 2.2; bz -= Z * q * 1.5; } } }
    else { p.prox -= dt; if (!p.alvo || p.prox < 0 || Math.abs(p.alvo.x - p.x) < 0.5) { p.prox = 7 + R() * 7; const lado = p.x > 0 ? -1 : 1; p.faixa = lim(p.faixa + (R() - 0.5) * 0.5, 0, 1); p.alvo = { x: lado * (0.5 + R() * 0.4) * B.x, y: faixaY(p.faixa), z: -2.7 + R() * 3.4 }; } ax = p.alvo.x; ay = p.alvo.y; az = p.alvo.z; }
    // it turns round only when the goal is clearly behind, or at the glass
    const dx = ax - p.x, tras = c ? p.esc * 0.5 + 0.1 : e.cardume ? 1.5 : 0.8, lim0 = B.x * 1.05 - p.esc * 0.25; if (dx * p.dir < -tras && p.vira <= 0) { p.dir = -p.dir; p.vira = c ? 0.8 : 2.6; } if (p.x * p.dir > lim0) { p.dir = -p.dir; p.vira = 1.2; } p.vira -= dt;
    const s = lim((az - p.z) * 0.16 + bz * 0.3, c ? -0.45 : -0.24, c ? 0.45 : 0.24); let quer = p.dir > 0 ? s : Math.PI - s, d = Math.atan2(Math.sin(quer - p.th), Math.cos(quer - p.th)); if (Math.abs(d) > 1.6 && Math.sin(p.th + d / 2) < 0) d -= Math.sign(d) * 2 * Math.PI; // round towards the viewer
    const giro = lim(d * 2.4, -2.5, 2.5) * (e.cardume ? 1.15 : 0.85); p.dth += (giro - p.dth) * Math.min(1, dt * 5); p.th += p.dth * dt; p.th = Math.atan2(Math.sin(p.th), Math.cos(p.th));
    p.ciclo -= dt * corre; if (p.ciclo < 0) p.ciclo = 1.4 + R() * 1.8; const bate = p.ciclo > (corre > 1 ? 0.2 : 0.8) || Math.abs(p.dth) > 1; const vq = e.v * corre * (bate ? 1.15 : 0.55) * (e.cardume ? lim(0.75 + dx * p.dir * 0.35, 0.45, 1.5) : 1); p.v += (vq - p.v) * Math.min(1, dt * (bate ? 2.4 : 0.8)); p.amp += ((bate ? 0.85 : 0.25) - p.amp) * Math.min(1, dt * 4); p.fase += dt * (3 + p.v * 6.5 / Math.sqrt(p.esc)) * (bate ? 1 : 0.5); p.curva += (lim(-p.dth * 0.3, -0.6, 0.6) - p.curva) * Math.min(1, dt * 5);
    const frente = Math.cos(p.th); p.x += (frente * p.v + bx * 0.5) * dt; p.z = lim(p.z + (Math.sin(p.th) * p.v * (c ? 1.3 : 0.7) + bz * 0.35) * dt, -3.4, 0.9);
    const vmax = Math.max(0.12, p.v * Math.abs(frente)) * (c ? 0.75 : 0.32); p.vy += (lim((ay - p.y) * 0.5 + by * 0.5, -vmax, vmax) - p.vy) * Math.min(1, dt * 1.5); p.y = lim(p.y + p.vy * dt, PISO * B.y - 0.1, B.y * 0.86); p.x = lim(p.x, -B.x * 1.12, B.x * 1.12);
    p.tilt += (lim(p.vy * 0.35, -INCL, INCL) * Math.abs(frente) - p.tilt) * Math.min(1, dt * 3); pintar(p);
  }
  function pintar(p) { p.m.position.set(p.x, p.y, p.z); p.m.rotation.y = -p.th; p.m.rotation.z = p.tilt; const u = p.m.material.uniforms; u.fase.value = p.fase; u.amp.value = p.amp; u.curva.value = p.curva; }
  let mats = null;
  function andar(dt) {
    if (!ren) { carregado ||= montar(); return; } if (!peixes.length && !aberto) return void (tempo += dt); tempo += dt; uni.t.value = tempo; alvoT -= dt; if (alvoT < 0) { alvoT = 8 + R() * 5; andar.f = ((andar.f ?? 0.75) + 0.32 + R() * 0.25) % 1; alvo.set((alvo.x > 0 ? -1 : 1) * (0.3 + R() * 0.35) * B.x, faixaY(0.12 + 0.76 * andar.f), -2.2 + R() * 2.2); }
    for (const p of peixes) nadar(p, dt);
    for (let i = comida.length - 1; i >= 0; i--) { const c = comida[i]; c.t = (c.t || 0) + dt; if (c.t > c.boia) c.y -= dt * c.v; c.x += Math.sin(tempo * 2 + c.f) * dt * 0.12; c.m.position.set(c.x, c.y, c.z); c.m.rotation.z += dt; if (c.y < PISO * B.y) c.m.scale.multiplyScalar(Math.exp(-dt * 1.6)); if (c.y < -50 || c.t > 22) { cena.remove(c.m); comida.splice(i, 1); } }
    const a = bolhas.geometry.attributes.position; bolhas.v.forEach((b, i) => { if (b.y > B.y) { b.e -= dt; if (b.e < 0) { b.e = R() * 5; b.x = B.x * 0.55 + (R() - 0.5) * 0.16; b.z = -1.8; b.y = -B.y + 0.3; b.v = 0.9 + R() * 0.6; } a.setXYZ(i, 0, 99, 0); return; } b.y += b.v * dt; a.setXYZ(i, b.x + Math.sin(b.y * 4 + i) * 0.07, b.y, b.z); }); a.needsUpdate = true;
  }
  function mini() { if (!ren || !fundo || !geos.disco || !bolhas || aberto) return null; if (W !== 340) medir(340, 167, 1); ren.render(cena, cam); return ren.domElement; }
  function racao(px, py) { mats ||= ['#d9622f', '#e0a13c', '#b64a2a'].map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); const x = (px / W * 2 - 1) * B.x; Som.toca('agua', { v: 0.16, tom: 1.5 }); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.05 + R() * 0.03, 5), mats[i % 3]); const c = { x: x + (R() - 0.5) * 0.9, y: B.y * (0.8 + R() * 0.03), z: -1.5 + R() * 1.6, v: 0.16 + R() * 0.12, boia: 1.5 + R() * 3, f: R() * 6, m }; comida.push(c); cena.add(m); } }
  function barra() {
    const b = $('#oBarra'); b.replaceChildren(); const so = !!fase, lista = so ? (Jogo.d.peixes.neon ? [] : ['neon']) : Object.keys(ESP);
    const usados=Object.keys(Jogo.d.peixes).length;
    const contador=document.createElement('span'); contador.className='linha'; contador.textContent=usados+' / 3'; b.append(contador);
    for (const k of lista) { const e = document.createElement('button'), tem = Jogo.d.peixes[k]; e.className = 'item' + (tem ? ' sel' : '') + (so ? ' nova' : ''); e.innerHTML = `<img src="${IMAGENS['arte/a/' + ESP[k].img + '.webp']}" alt=""><span>${t(k)}</span>`; e.onclick = () => { if (Jogo.d.peixes[k]) { if (so) return; delete Jogo.d.peixes[k]; tirar(k); Som.toca('agua', { v: 0.2, tom: 1.3 }); } else {
        if(Object.keys(Jogo.d.peixes).length>=3){
          Jogo.dica(Comum.idioma==='pt'?'Cabem três espécies. Toque numa selecionada para abrir espaço.':'Three species fit. Tap a selected one to make room.',4000);return;
        }
        Jogo.d.peixes[k] = 1; criar(k, true); Som.toca('agua', { v: 0.5 }); Som.toca('bolha', { v: 0.3, em: 0.25 }); Comum.vibrar(14); if (so) setTimeout(() => aberto && Jogo.dica(t('d_racao'), 0), 1500); } Jogo.guardar(); barra(); }; b.append(e); }
  }
  async function abrir(id, f) { if (!ren) carregado ||= montar(); await carregado; await new Promise(requestAnimationFrame); aberto = true; fase = f; comeu = 0; medir(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 1.75)); for (const p of peixes) { p.x = lim(p.x, -B.x, B.x); p.y = lim(p.y, -B.y * 0.8, B.y * 0.8); } barra(); if (!f && Cuidado.fome(Jogo.d) && peixes.length) setTimeout(() => aberto && Jogo.dica(t('d_racao'), 5000), 500); if (f) setTimeout(() => Jogo.dica(t(Jogo.d.peixes.neon ? 'd_racao' : 'd_por'), 0), 500); antes = performance.now(); if (!laco) laco = requestAnimationFrame(quadro); }
  function quadro(agora) { laco = 0; if (!aberto || document.hidden) return; const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora; andar(dt); ren.render(cena, cam); laco = requestAnimationFrame(quadro); }
  function fechar() { gesto=chamar=null; aberto = false; cancelAnimationFrame(laco); laco = 0; W = 0; }
  const vidro=$('#tanque');
  vidro.addEventListener('pointerdown',e=>{
    if(!aberto||gesto)return;
    vidro.setPointerCapture(e.pointerId);
    const v = new THREE.Vector3();
    let dist=38, k=null;
    for (const p of peixes){
      v.copy(p.m.position).project(cam);
      const r=Math.hypot((v.x+1)*W/2-e.clientX,(1-v.y)*H/2-e.clientY);
      if(r<dist){dist=r;k=p.k;}
    }
    const perola=perolas?.visible && (v.copy(perolas.position).project(cam),Math.hypot((v.x+1)*W/2-e.clientX,(1-v.y)*H/2-e.clientY)<48);
    gesto={id:e.pointerId,x:e.clientX,y:e.clientY,k,perola};
    if(k&&!perola){Som.toca('bolha',{v:.18});Jogo.dica(t(k),1600);}
  });
  vidro.addEventListener('pointermove',e=>{
    if(!gesto||e.pointerId!==gesto.id||!aberto)return;
    if(Math.hypot(gesto.x-e.clientX,gesto.y-e.clientY)<8&&!gesto.move)return;
    gesto.move=true;
    const x=lim(e.clientX/W*2-1,-.82,.82);
    if(gesto.perola){Jogo.d.perolaX=x;perolas.position.x=x*B.x;return;}
    chamar={k:gesto.k,x:x*B.x,y:lim(1-2*e.clientY/H,-.48,.72)*B.y,ate:performance.now()+1800};
  });
  vidro.addEventListener('pointercancel',()=>{gesto=null;chamar=null});
  vidro.addEventListener('pointerup',e=>{
    if(!gesto||gesto.id!==e.pointerId)return;
    const a=gesto;gesto=null;
    if(a.perola){Jogo.guardar();return;}
    if(!aberto||a.move||!peixes.length)return;
    if(a.k&&!fase){chamar={k:a.k,x:(2*a.x/W-1)*B.x,y:(1-2*a.y/H)*B.y,ate:performance.now()+1600};return;}
    if(performance.now()-ultimaComida<2400||comida.length>12)return;
    ultimaComida=performance.now();Jogo.dica(null);racao(e.clientX,e.clientY);
  }); addEventListener('resize', () => aberto && medir(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 1.75)));
  (window.Telas ||= {}).aquario = { abrir, fechar, pausar(v) { if (!v && aberto && !laco) { antes = performance.now(); laco = requestAnimationFrame(quadro); } } };
  return { andar, mini, recomecar, get peixes() { return peixes; } };
})();
window.Aquario = Aquario;
