// The painted boss: one image on a WebGL quad, bent by a shader so it breathes, talks, blinks, takes hits and burns.
// Without WebGL it falls back to a plain <canvas> picture. All coordinates are fractions of the picture, y down.
const Retrato = (() => {
  'use strict';
  const FRAG = `precision highp float; varying vec2 p; uniform sampler2D tx; uniform vec2 esc, des; uniform float t, boca, piscar, golpe, raiva, morte, calma, tique, sombra;
  uniform vec4 o1, o2, o3, bc; uniform vec2 rosto;
  float h(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7)))*43758.5453); }
  float n(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  float fb(vec2 q){ return n(q)*.55+n(q*2.3)*.3+n(q*5.1)*.15; }
  float palpebra(vec2 u, vec4 o, float k){ if(o.z<=0.) return 0.; vec2 d=(u-o.xy)/o.zw; return smoothstep(1.,.55,length(d))*k; }
  float olho(vec2 u, vec4 o){ if(o.z<=0.) return 0.; vec2 d=(u-o.xy)/(o.zw*1.1); return smoothstep(1.,0.,length(d)); }
  void main(){
    vec2 u=p*esc+des; float am=1.-calma;
    // breath: chest swells, head rises and sways
    float r=sin(t*1.25), topo=smoothstep(.75,.15,u.y), peito=smoothstep(.35,.95,u.y);
    u.x=.5+(u.x-.5)*(1.-(.012*r)*peito*am); u.y+=(.0065*r*(.4+topo)-.004*peito*r)*am;
    u.x+=(sin(t*.47)*.007+sin(t*.81)*.004)*topo*am;
    // rage leans in
    u=rosto+(u-rosto)*(1.-.10*raiva-.05*golpe);
    // hit: ripple from the face
    float dr=distance(u*vec2(.684,1.),rosto*vec2(.684,1.)); u+=normalize(u-rosto+.0001)*sin(dr*46.-golpe*18.)*.016*golpe*smoothstep(.5,0.,dr);
    // jaw: what is under the mouth line slides down
    vec2 b=(u-bc.xy)/bc.zw; float mand=smoothstep(0.,.35,b.y)*smoothstep(1.,.45,b.y)*smoothstep(1.,.3,abs(b.x)); float dentro=smoothstep(.0,.12,b.y)*smoothstep(.42,.2,b.y)*smoothstep(.62,.25,abs(b.x))*boca;
    u.y-=boca*.028*mand;
    // eyelids: pull the skin above the eye over it
    float pp=max(max(palpebra(u,o1,max(piscar,tique)),palpebra(u,o2,piscar)),palpebra(u,o3,piscar)); u.y-=pp*max(o1.w,.012)*1.7;
    vec3 c=texture2D(tx,clamp(u,.002,.998)).rgb;
    if(golpe>.02){ c.r=mix(c.r,texture2D(tx,clamp(u+vec2(.012*golpe,0.),.002,.998)).r,.8); }
    c*=1.-dentro*.55; c*=1.-pp*.25;
    // candle light, always moving
    float vela=.93+.07*n(vec2(t*2.6,1.))+.05*n(vec2(t*7.,4.)); vec2 lz=vec2(.5+.04*sin(t*.7),1.02); c*=vela*(1.05+.28*smoothstep(1.1,.1,distance(u,lz)));
    float ol=olho(u,o1)+olho(u,o2)+olho(u,o3); float lum=dot(c,vec3(.3,.6,.1)); c+=ol*(1.-pp)*lum*vec3(1.1,.62,.28)*(.18+.9*raiva+.15*sin(t*1.7));
    c=mix(c,c*vec3(1.35,.72,.62),raiva*.6); c+=golpe*golpe*vec3(.42,.34,.26)*smoothstep(.62,.0,dr);
    c*=1.-sombra*(1.-min(1.,ol*1.4)); 
    if(morte>0.){ float q=fb(u*vec2(5.,7.))*.8+u.y*.35, k=morte*1.35-.1; float borda=smoothstep(k+.09,k,q); if(q<k) c=vec3(.018,.026,.024)+lum*vec3(.13,.12,.105); else c=mix(c,vec3(1.,.48,.14)*(1.1-.8*(q-k)/.09),borda*.95); }
    gl_FragColor=vec4(c,1.); }`;
  const VERT = 'attribute vec2 a; varying vec2 p; void main(){ p=vec2(a.x*.5+.5,.5-a.y*.5); gl_Position=vec4(a,0.,1.); }';
  let cv, gl, prog, U = {}, g2, img = null, dados = null, pronta = false, larg = 1, alt = 1;
  const v = { boca: 0, piscar: 0, golpe: 0, raiva: 0, raivaAlvo: 0, morte: 0, matando: false, tique: 0, sombra: 1, sombraAlvo: 0, t: 0 }; let prox = 2, bocaFn = () => 0;
  function iniciar(canvas) {
    cv = canvas; gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    const montar = () => {
      const S = (tp, src) => { const s = gl.createShader(tp); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); return s; };
      prog = gl.createProgram(); gl.attachShader(prog, S(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, S(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog); gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      U = {}; for (const k of ['esc', 'des', 't', 'boca', 'piscar', 'golpe', 'raiva', 'morte', 'calma', 'tique', 'sombra', 'o1', 'o2', 'o3', 'bc', 'rosto']) U[k] = gl.getUniformLocation(prog, k);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
      if (img) enviar();
    };
    if (gl) { try { montar(); } catch { gl = null; } if (gl) { cv.addEventListener('webglcontextlost', (e) => e.preventDefault()); cv.addEventListener('webglcontextrestored', montar); } }
    if (!gl) g2 = cv.getContext('2d');
    const medir = () => { const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; const k = Math.min(devicePixelRatio || 1, 1.6); larg = r.width; alt = r.height; cv.width = Math.round(larg * k); cv.height = Math.round(alt * k); if (gl) gl.viewport(0, 0, cv.width, cv.height); if (pronta) desenhar(); };
    new ResizeObserver(medir).observe(cv); medir();
  }
  const enviar = () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  async function chefe(src, d) { pronta = false; dados = d; Object.assign(v, { boca: 0, golpe: 0, raiva: 0, raivaAlvo: 0, morte: 0, matando: false, sombra: 1, sombraAlvo: 0, tique: 0 }); img = await Comum.imagem(src); if (gl) enviar(); pronta = true; desenhar(); }
  /** picture fraction shown at each stage point: covers the stage, keeping the face around 44% of the height */
  function encaixe() { const a = img.width / img.height, s = larg / alt; let ex, ey; if (s < a) { ey = 1; ex = s / a; } else { ex = 1; ey = a / s; } const z = dados.zoom || 1; ex /= z; ey /= z; const dy = Math.max(0, Math.min(1 - ey, dados.rosto[1] - ey * 0.44)), dx = Math.max(0, Math.min(1 - ex, dados.rosto[0] - ex / 2)); return [ex, ey, dx, dy]; }
  const naTela = (x, y) => { if (!pronta) return [larg / 2, alt * 0.4]; const [ex, ey, dx, dy] = encaixe(); return [((x - dx) / ex) * larg, ((y - dy) / ey) * alt]; };
  function desenhar() {
    if (!img) return; const [ex, ey, dx, dy] = encaixe();
    if (!gl) { g2.drawImage(img, dx * img.width, dy * img.height, ex * img.width, ey * img.height, 0, 0, cv.width, cv.height); g2.fillStyle = `rgba(8,14,12,${Math.max(v.sombra, v.morte)})`; g2.fillRect(0, 0, cv.width, cv.height); return; }
    gl.uniform2f(U.esc, ex, ey); gl.uniform2f(U.des, dx, dy); for (const k of ['t', 'boca', 'piscar', 'golpe', 'raiva', 'morte', 'tique', 'sombra']) gl.uniform1f(U[k], v[k]);
    gl.uniform1f(U.calma, Comum.calmo() ? 0.8 : 0); gl.uniform2f(U.rosto, ...dados.rosto); const z = [0, 0, 0, 0]; gl.uniform4f(U.o1, ...(dados.olhos[0] || z)); gl.uniform4f(U.o2, ...(dados.olhos[1] || z)); gl.uniform4f(U.o3, ...(dados.olhos[2] || z)); gl.uniform4f(U.bc, ...dados.boca);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  /** advances and paints; dt in seconds */
  function passo(dt) {
    if (!pronta) return; v.t += dt; const vai = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k));
    v.boca = vai(v.boca, bocaFn(), 26); v.golpe = Math.max(0, v.golpe - dt * 2.1); v.raiva = vai(v.raiva, v.raivaAlvo, 3.5); v.sombra = vai(v.sombra, v.sombraAlvo, 2.6);
    prox -= dt; v.piscar = !dados.caveira && prox < 0.16 && prox > 0 ? 1 - Math.abs(prox - 0.08) / 0.08 : 0; if (prox < 0) prox = 2.2 + Math.random() * 4;
    v.tique = Math.max(0, v.tique - dt * 3.2); if (v.matando) v.morte = Math.min(1, v.morte + dt * 0.48);
    desenhar();
  }
  return { iniciar, chefe, passo, naTela, golpe: (f = 1) => { v.golpe = Math.min(1, f); }, raiva: (x) => { v.raivaAlvo = x; }, sombra: (x) => { v.sombraAlvo = x; }, matar: () => { v.matando = true; }, tique: () => { v.tique = 1; }, set boca(f) { bocaFn = f; } };
})();
