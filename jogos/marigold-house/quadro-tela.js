// One painting on the bench: clean picture + damage map + what the hand has already done. Everything is a material of the 3D scene itself:
// no second WebGL context and no maths that needs more than a phone gives. The mask is an ordinary 2D canvas, red = cotton (or varnish), green = knife, blue = brush.
'use strict';
function Pintura() {
  const { W, H, GW, GH } = RegQuadro, cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: false }); cv.width = W; cv.height = H;
  const tex = (t) => { t.flipY = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
  const M = tex(new THREE.CanvasTexture(cv)), seco = new Float32Array(GW * GH), px = new Uint8Array(GW * GH * 4), A = tex(new THREE.DataTexture(px, GW, GH)); let D = null, P = null, molhou = false;
  const u = { P: { value: null }, D: { value: null }, M: { value: M }, A: { value: A }, fim: { value: new THREE.Vector4() }, verniz: { value: 0 }, brilho: { value: 0 }, pista: { value: new THREE.Vector3() }, pede: { value: 0 }, qual: { value: 0 }, t: { value: 0 } };
  const material = new THREE.ShaderMaterial({ uniforms: u, toneMapped: false, vertexShader: 'varying vec2 vu; void main(){ vu=vec2(uv.x,1.0-uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `precision highp float; uniform sampler2D P,D,M,A; uniform vec4 fim; uniform float verniz,brilho,pede,qual,t; uniform vec3 pista; varying vec2 vu;
     const vec2 px=vec2(1.0/${W}.0,1.0/${H}.0);
     float varre(float f){ return clamp((f*1.5-(vu.x+vu.y)*0.5)*3.0,0.0,1.0); }
     void main(){
       vec2 uv=vu; vec4 d=texture2D(D,uv); vec3 bruto=texture2D(M,uv).rgb; vec3 m=max(bruto,vec3(varre(fim.x),varre(fim.y),varre(fim.z)));
       vec3 c=texture2D(P,uv).rgb; float trama=0.5+0.25*sin(uv.x*${W}.0*2.1)+0.25*sin(uv.y*${H}.0*2.1);
       // flaked paint: chalky ground until retouched
       float falta=1.0-smoothstep(0.1,0.75,m.b), buraco=smoothstep(0.38,0.55,d.g), sombraB=smoothstep(0.38,0.55,texture2D(D,uv-px*2.5).g);
       vec3 gesso=vec3(0.87,0.82,0.70)*(0.9+0.12*trama); gesso*=1.0-0.28*buraco*(1.0-sombraB);
       c*=1.0-0.45*smoothstep(0.08,0.38,d.g)*(1.0-buraco)*falta; c=mix(c,gesso,buraco*falta);
       // before the new varnish the paint is dull and dry; under it the colours go deep
       float vz=max(varre(fim.w),verniz*bruto.r); vec3 fosco=mix(vec3(dot(c,vec3(0.3,0.55,0.15))),c,0.6)*0.82+0.14; c=mix(fosco,pow(c,vec3(1.1))*1.06,vz);
       // the old varnish: loose dust goes first, then the brown thins out
       float limpo=m.r; c*=1.0-d.a*mix(0.34,0.07,limpo); float grosso=0.6+d.r*0.75, sujo=clamp(1.0-limpo*1.06,0.0,1.0)*grosso, po=clamp(1.0-limpo*2.6,0.0,1.0);
       vec3 passa=exp(-sujo*vec3(0.62,1.05,1.95)); c=mix(c,vec3(dot(c,vec3(0.3,0.55,0.15))),0.35*min(1.0,sujo))*passa+vec3(0.105,0.066,0.022)*(1.0-passa.b);
       float grao=d.r*0.88+trama*0.12; c=mix(c,vec3(0.45,0.41,0.33)*(0.72+0.4*grao),po*(0.16+0.42*smoothstep(0.35,0.95,grao)));
       // wet: deeper colour and a sheen that dries off
       float w=texture2D(A,uv).r; c=mix(c,c*c*(1.75-c*0.55),w*0.38); float risco=abs((uv.x*0.8+uv.y)-0.62-0.05*sin(uv.x*17.0+uv.y*9.0)); c+=vec3(1.0,0.97,0.9)*w*(0.04+0.13*(1.0-smoothstep(0.0,0.55,risco))*(0.55+0.45*trama));
       // wax, lit from the upper left
       float alt=d.b, fica=1.0-smoothstep(0.06,0.65,m.g), cera=smoothstep(0.17,0.27,alt)*fica; vec2 e=px*vec2(5.0,6.0);
       float sc=smoothstep(0.17,0.4,texture2D(D,uv-e).b)*(1.0-smoothstep(0.2,0.7,texture2D(M,uv-e).g))*(1.0-varre(fim.y)); c*=1.0-0.35*sc*(1.0-cera);
       if(cera>0.0){ float dx=texture2D(D,uv+vec2(px.x*3.0,0.0)).b-texture2D(D,uv-vec2(px.x*3.0,0.0)).b, dy=texture2D(D,uv+vec2(0.0,px.y*3.0)).b-texture2D(D,uv-vec2(0.0,px.y*3.0)).b; vec3 n=normalize(vec3(-dx*2.2,-dy*2.2,0.55));
         float luz=max(dot(n,normalize(vec3(-0.55,-0.65,0.55))),0.0), esp=pow(max(dot(n,normalize(vec3(-0.3,-0.4,0.86))),0.0),22.0); vec3 k=mix(vec3(0.66,0.52,0.32),vec3(0.91,0.83,0.62),smoothstep(0.35,1.0,alt)); k=k*(0.48+0.68*luz)+esp*0.045+(trama-0.5)*0.05; c=mix(c*vec3(1.0,0.8,0.5),k,cera*(0.39+0.25*smoothstep(0.35,0.85,alt))); }
       // what this tool still has to do glows a little, so no stroke is wasted
       float alvo=qual<0.5?1.0-smoothstep(0.3,0.75,m.r):qual<1.5?cera:qual<2.5?buraco*falta:1.0-smoothstep(0.3,0.7,vz); c+=vec3(1.0,0.72,0.25)*alvo*pede*(0.16+0.10*sin(t*4.2));
       float faixa=(uv.x*0.75+uv.y*0.5)-(brilho*2.2-0.5); c+=vec3(1.0,0.95,0.82)*exp(-faixa*faixa*90.0)*0.32*step(0.001,brilho);
       if(pista.z>0.0){ float r=length((uv-pista.xy)*vec2(1.0,1.3333)), q=(r-0.045-0.03*fract(pista.z*3.0))*90.0; c=mix(c,vec3(1.0,0.97,0.85),exp(-q*q)*0.85*min(1.0,(1.0-pista.z)*3.0)); }
       gl_FragColor=vec4(c,1.0); }` });

  // three dabs per tool with frayed edges, picked in turn and rotated
  const COR = ['255,0,0', '0,255,0', '0,0,255', '255,0,0'], FIBRA = [0.34, 0.2, 0.28, 0.4], dabs = {}; let vez = 0;
  function dab(f, i) { return dabs[f + '.' + i] ||= (() => { const n = 128, c = document.createElement('canvas'), q = c.getContext('2d'), r = RegQuadro.sorte(7 + f * 31 + i), im = q.createImageData(n, n), fa = Array.from({ length: 9 }, (_, k) => [r() * 6.283, (0.5 + r()) / (1 + k * 0.35)]); c.width = c.height = n; const [R, G, B] = COR[f].split(',');
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (x + 0.5) / n * 2.6 - 1.3, dy = (y + 0.5) / n * 2.6 - 1.3, a = Math.atan2(dy, dx); let s = 0; fa.forEach(([p, k], j) => (s += Math.sin(a * (j + 2) + p) * k)); const d = f === 1 ? Math.max(Math.abs(dx),Math.abs(dy)*1.24) : Math.hypot(dx, dy) + s * 0.05 * FIBRA[f] / 0.3 + (r() - 0.5) * FIBRA[f] * 0.3, t = Math.max(0, Math.min(1, (1.06 - d) / (f === 1 ? .24 : .72))), o = (y * n + x) * 4; im.data[o] = +R; im.data[o + 1] = +G; im.data[o + 2] = +B; im.data[o + 3] = 255 * t * t * (3 - 2 * t); } q.putImageData(im, 0, 0); return c; })(); }
  const limpar = () => { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); M.needsUpdate = true; };
  let cenaF = null, camF = null;
  return {
    material, u, limpar, tela: cv,
    carregar(img, dano) { P?.dispose(); P = new THREE.Texture(img); P.flipY = false; P.minFilter = THREE.LinearMipmapLinearFilter; P.anisotropy = 4; P.needsUpdate = true; D?.dispose(); D = tex(new THREE.DataTexture(dano instanceof Uint8Array ? dano : new Uint8Array(dano), W, H)); u.P.value = P; u.D.value = D; seco.fill(0); px.fill(0); A.needsUpdate = true; limpar(); },
    /** puts back a saved mask: a small canvas of the progress grid */
    mascara(c) { limpar(); g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, W, H); M.needsUpdate = true; },
    /** dabs: [[u,v]], raio as fraction of the width, f = tool index */
    carimbar(pontos, raio, forca, f) {
      if (!pontos.length) return; const l = raio * W * 2.6; g.globalCompositeOperation = 'screen'; g.globalAlpha = Math.min(1, forca);
      for (const [x, y] of pontos) { const i = vez++ % 3, a = f === 1 ? -.24 : vez * 2.4; g.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x * W, y * H); g.drawImage(dab(f, i), -l / 2, -l / 2, l, l);
        if (f !== 1) { const R = raio * GW * 1.05, X = x * GW, Y = y * GH; for (let j = Math.max(0, Y - R | 0); j <= Math.min(GH - 1, Y + R); j++) for (let k = Math.max(0, X - R | 0); k <= Math.min(GW - 1, X + R); k++) { const d = Math.hypot(k + 0.5 - X, j + 0.5 - Y) / R; if (d < 1) seco[j * GW + k] = Math.min(1, seco[j * GW + k] + (1 - d) * 0.5); } molhou = true; } }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; M.needsUpdate = true;
    },
    secar(dt) { if (!molhou) return; let m = 0; const f = Math.exp(-dt * 0.9); for (let i = 0; i < seco.length; i++) { seco[i] *= f; if (seco[i] > m) m = seco[i]; px[i * 4] = seco[i] * 255; } molhou = m > 0.004; A.needsUpdate = true; },
    /** small picture of how it is now, for the wall and the save */
    foto(w = 150, h = 200) {
      if (!cenaF) { cenaF = new THREE.Scene(); camF = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2); camF.position.z = 1; cenaF.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)); }
      const R = Mundo.ren, rt = new THREE.WebGLRenderTarget(w, h), b = [u.pede.value, u.pista.value.z, u.brilho.value], q = new Uint8Array(w * h * 4); u.pede.value = u.pista.value.z = u.brilho.value = 0; R.setRenderTarget(rt); R.render(cenaF, camF); R.readRenderTargetPixels(rt, 0, 0, w, h, q); R.setRenderTarget(null); rt.dispose(); [u.pede.value, u.pista.value.z, u.brilho.value] = b;
      const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = w; c.height = h; const im = k.createImageData(w, h); for (let y = 0; y < h; y++) im.data.set(q.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); k.putImageData(im, 0, 0); return c;
    },
  };
}
