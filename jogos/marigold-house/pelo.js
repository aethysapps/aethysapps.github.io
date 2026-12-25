// Carpet with real pile: one thin mesh repeated in layers, each a little higher, keeping only the threads that reach it.
// A small map remembers which way the vacuum combed each spot, so its trail stays light and dark on the pile.
const Pelo = (() => {
  'use strict';
  const M = Mundo, N = 128, CAM = 10;
  const VERT = 'attribute float cam; varying float vCam; varying vec2 vPl; uniform float uAlt;\n';
  const FRAG = `varying float vCam; varying vec2 vPl; uniform sampler2D uTrilha; uniform vec4 uArea;
float hp(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
`;
  /** mat = a room material; geo = flat shape lying on y=0; area = [x0, z0, w, d] in the coordinates of the mesh */
  function criar(mat, geo, area, alt = 0.034) {
    const px = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { px[i * 4] = px[i * 4 + 1] = 128; px[i * 4 + 3] = 255; } const tx = new THREE.DataTexture(px, N, N); tx.magFilter = tx.minFilter = THREE.LinearFilter; tx.needsUpdate = true;
    const antes = mat.onBeforeCompile; mat.defines.PELO = 1; mat.normalMap = null; mat.roughness = 1; mat.onBeforeCompile = (sh, r) => {
      antes(sh, r); Object.assign(sh.uniforms, { uTrilha: { value: tx }, uArea: { value: new THREE.Vector4(...area) }, uAlt: { value: alt } });
      sh.vertexShader = VERT + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCam=cam; vPl=position.xz; transformed.y+=uAlt*cam;');
      sh.fragmentShader = FRAG + sh.fragmentShader.replace('#include <map_fragment>', `
 vec4 tr=texture2D(uTrilha,(vPl-uArea.xy)/uArea.zw); vec2 pen=tr.rg*2.-1.; float feito=tr.b;
 vec2 solto=vec2(sin(vPl.x*9.+vPl.y*5.),cos(vPl.y*8.-vPl.x*6.))*.35; vec2 dirp=mix(solto,pen,feito); vec2 pf=vPl-dirp*vCam*vCam*.03;
 vec2 g=pf*78.; vec2 ig=floor(g); vec2 fg=fract(g)-.5+vec2(hp(ig+3.)-.5,hp(ig+7.)-.5)*.5; float alto=.45+.55*hp(ig); float fio=alto*(1.-dot(fg,fg)*2.2);
 if(vCam>.01 && fio<vCam) discard;
 #include <map_fragment>
 float luzp=dot(normalize(pen+vec2(.0001)),normalize(vec2(-.42,-.9)))*length(pen); diffuseColor.rgb*=(.5+.62*sqrt(max(vCam,.02)))*(.9+.16*hp(ig+11.))*mix(.93,1.03+.2*luzp,feito);`);
    };
    const lay = new Float32Array(CAM).map((_, i) => (i < CAM / 2 ? i * 2 : (i - CAM / 2) * 2 + 1) / (CAM - 1)), g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, geo.attributes[k]); g.setAttribute('cam', new THREE.InstancedBufferAttribute(lay, 1)); g.instanceCount = CAM; const o = new THREE.Mesh(g, mat); o.receiveShadow = true; o.castShadow = false; o.frustumCulled = false; o.userData.solta = 1; o.userData.pelo = 1; o.raycast = () => {};
    let suja = false; const eu = { o, tx, px, area,
      /** combs a disc of radius r at (x, z), pointing the pile along (dx, dz) */
      pentear(x, z, dx, dz, r) { const l = Math.hypot(dx, dz); if (l < 1e-4) return; dx /= l; dz /= l; const cx = (x - area[0]) / area[2] * N, cz = (z - area[1]) / area[3] * N, rx = r / area[2] * N, rz = r / area[3] * N; for (let j = Math.max(0, Math.floor(cz - rz)); j <= Math.min(N - 1, cz + rz); j++) for (let i = Math.max(0, Math.floor(cx - rx)); i <= Math.min(N - 1, cx + rx); i++) { const e = Math.hypot((i + 0.5 - cx) / rx, (j + 0.5 - cz) / rz); if (e >= 1) continue; const k = Math.min(1, (1 - e) * 3.5), q = (j * N + i) * 4; px[q] += (128 + dx * 127 - px[q]) * k; px[q + 1] += (128 + dz * 127 - px[q + 1]) * k; px[q + 2] += (255 - px[q + 2]) * k; } suja = true; },
      /** neat stripes, for a carpet that was vacuumed before */
      listrar() { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = area[0] + (i + 0.5) / N * area[2], z = area[1] + (j + 0.5) / N * area[3], f = (x * 0.94 + z * 0.34) / 0.3, s = Math.floor(f) % 2 ? 1 : -1, b = Math.min(1, (0.5 - Math.abs(f - Math.floor(f) - 0.5)) * 9), q = (j * N + i) * 4; px[q] = 128 - 0.34 * s * b * 120; px[q + 1] = 128 + 0.94 * s * b * 120; px[q + 2] = 235; } suja = true; },
      // even layers come first: a slow phone draws only those
      andar() { g.instanceCount = Mundo.medir.max < 1.5 && (devicePixelRatio || 1) >= 1.5 ? CAM / 2 : CAM; if (suja) { tx.needsUpdate = true; suja = false; } } };
    return eu;
  }
  return { criar };
})();
