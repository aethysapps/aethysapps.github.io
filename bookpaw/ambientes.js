// A coordinated room per series. The shop and the renderer share the very same item definitions.
const papel = '#fff0d5', metal = '#a4bec7', tinta = '#37263f', ouro = '#e9b257', luz = '#fff59c', vermelho = '#cf3f46', verde = '#368361';
export const AMBIENTES = {}, MATERIAIS = {};
const piso = (nome, c, p) => ({ nome, c, p, preco: 120 });
function conjunto(tema, id, nome, cor, linha, contraste, simbolo, parede, chao) {
  AMBIENTES[tema] = { tema, id, nome, cor, linha, contraste, simbolo: simbolo.split('/'), itens: {} };
  MATERIAIS[id] = { parede, piso: chao };
}
conjunto('acotar', 'estelar', 'das estrelas', '#414575', '#ffe294', '#a290c6',
  '...x.../.x.x.x./...x.../..xxx../.xxxxx./xx.x.xx/x..x..x', piso('Jardim da primavera','#bea1b0','flor'), piso('Bosque da primavera','#92ad7c','grama'));
conjunto('tog', 'norte', 'do norte', '#1f6159', '#eed08b', '#8dc5b5',
  'x.....x/x.x.x.x/.xx.xx./..xxx../..xxx../...x.../...x...', piso('Chamas do reino','#9a4944','sol'), piso('Carvalho do norte','#bc875b'));
conjunto('crescente', 'neon', 'de neon', '#64346c', '#80f2f5', '#fa8ec3',
  '..xxx../.xx..../xx...x./xx..xxx/xx...x./.xx...x/..xxxx.', piso('Horizonte rosado','#74406a','picos'), piso('Dança sob as estrelas','#904e74','joia'));
conjunto('mitos', 'acampamento', 'do acampamento', '#216a85', '#ffe5a6', '#f69946',
  '...x.../x..x..x/x..x..x/xxxxxxx/...x.../...x.../...x...', piso('Pinhal dos chalés','#92ad8c','pinheiro'), piso('Deque do lago','#ba8454','taco'));
conjunto('vilao', 'fortaleza', 'da fortaleza', '#572941', '#f8c97a', '#c56781',
  '...x.../x.xxx.x/xx.x.xx/.xxxxx./.xxxxx./......./.xxxxx.', piso('Pedra da fortaleza','#796779','tijolo'), piso('Salão de vinho','#75384a','tecido'));
conjunto('crepusculo', 'neblina', 'da neblina', '#335653', '#cae8db', '#b95159',
  '...x.../..xxx../...x.../.xxxxx./..xxx../xxxxxxx/...x...', piso('Clareira de flores','#9189a4','flor'), piso('Lajes de névoa','#89979e','laje'));
conjunto('magia', 'feiticos', 'de feitiços', '#793046', '#fbd574', '#c17c50',
  '....xx./...xx../..xx.../.xxxxx./...xx../..xx.../.xx....', piso('Biblioteca de feitiços','#45546a','livro'), piso('Salão do banquete','#c69566','xadrez'));

function linha(g, c, ...pontos) {
  for (let j = 2; j < pontos.length; j += 2) {
    const x = pontos[j-2], y = pontos[j-1], dx = pontos[j] - x, dy = pontos[j+1] - y;
    const n = Math.max(1, Math.abs(dx), Math.abs(dy));
    for (let i = 0; i <= n; i++) g.p(x + Math.round(dx*i/n), y + Math.round(dy*i/n), c);
  }
}
const estrela = (g,x,y,c = papel) => { g.r(x-2,y,5,1,c); g.r(x,y-2,1,5,c); g.p(x,y,'#ffffff'); };
function marca(g, a, x, y, escala = 1, c = a.linha) {
  a.simbolo.forEach((l,j) => [...l].forEach((ch,i) => {
    if (ch === 'x') g.r(x + i*escala, y + j*escala, escala, escala, c);
  }));
}
function vista(g, a, hora, redonda, fechada) {
  const { r, o, p } = g, { tema, cor, linha: fio, contraste, escuro } = a;
  const noite = hora < 6 || hora >= 18, tarde = hora >= 16 && !noite;
  const ceu = noite ? '#23284d' : tarde ? '#f2977b' : tema === 'crepusculo' ? '#92acb2' : '#86cadd';
  const horizonte = noite ? '#69578a' : tarde ? '#ffc77b' : '#daebde';
  const w = redonda ? 21 : 24;
  // Paint in the middle of the frame, then clip both views by scanline.
  r(5,3,52,52,ceu); r(5,25,52,30,horizonte);
  o(38,16,5,5,noite ? papel : '#ffea9e');
  if (noite) { o(40,14,4,4,ceu); estrela(g,22,16); estrela(g,30,11); }
  else { r(13,20,15,2,papel); r(18,18,7,2,papel); }
  if (tema === 'acotar' || tema === 'tog') {
    for (const x of [17,43,30]) for (let i=0;i<18;i++) {
      const y = (x === 30 ? 19 : 24) + i;
      r(x-i,y,i+1,1,i<4 ? papel : contraste); r(x+1,y,i,1,i<2 ? papel : cor);
    }
  } else if (tema === 'crescente' || tema === 'vilao' || tema === 'magia') {
    for (let x=6;x<53;x+=6) {
      const y=22 + (x*7)%13;
      r(x,y,6,42-y,x%4 ? cor : escuro);
      if (tema !== 'crescente') for(let j=0;j<6;j++) r(x+2-(j>>1),y-6+j,2+(j>>1)*2,1,contraste);
      else r(x,y,6,1,contraste);
      for(let j=y+2;j<40;j+=4) r(x+2,j,2,2,noite ? fio : metal);
    }
  } else {
    for (let x=8;x<55;x+=5) {
      const y=22+(x*7)%11;
      for(let j=0;j<16;j++) r(x-(j>>2),y+j,1+(j>>2)*2,1,x%2 ? cor : escuro);
    }
  }
  r(5,39,52,16,noite ? '#33375c' : '#4f939e');
  for (let i=0;i<15;i++) r(6+i*7%44,40+i*5%13,4,1,i%2 ? horizonte : contraste);
  if (tema === 'mitos') { r(28,38,13,3,contraste); for(let j=0;j<10;j++) r(34-j,27+j,j+1,1,papel); }
  if (tema === 'crepusculo') for(let i=0;i<31;i++) r(8+i*13%45,7+i*11%41,1,3,'#c5e2eb');
  r(30,4,2,50,escuro); r(8,29,46,2,escuro);
  if (fechada) {
    r(6,3,50,51,cor);
    for (let x=8;x<55;x+=6) { r(x,5,1,48,escuro); r(x+2,5,1,48,contraste); }
    r(30,3,2,52,escuro); r(6,45,50,2,fio); marca(g,a,24,20,2);
  }
  for(let y=0;y<56;y++) {
    const dy=redonda ? Math.abs(28-y) : Math.max(0,26-y);
    const d=Math.round(Math.sqrt(Math.max(0,w*w-dy*dy)));
    if (!d) { g.apaga(0,y,62,1); continue; }
    g.apaga(0,y,30-d,1); g.apaga(32+d,y,30-d,1);
    r(30-d,y,3,1,escuro); r(29+d,y,3,1,escuro); p(31-d,y,fio); p(30+d,y,fio);
  }
  if(redonda) {
    for(let j=0;j<16;j++) {
      const x=Math.round(30+23*Math.cos(j*Math.PI/8)), y=Math.round(28+23*Math.sin(j*Math.PI/8));
      o(x,y,2,2,cor); p(x,y,fio);
    }
    r(18,51,26,3,escuro); r(19,51,24,1,fio);
  } else {
    for(const x of [1,49]) {
      r(x,6,12,48,cor);
      for(let y=6;y<54;y++) {
        const d=Math.min(5,Math.floor(Math.abs(31-y)/4));
        r(x+4-d,y,4+2*d,1,contraste); r(x+5,y,2,1,cor);
      }
      r(x,30,12,3,fio); r(x,50,12,2,fio);
    }
    r(0,4,62,2,escuro); r(0,54,62,3,escuro); r(0,54,62,1,fio);
  }
}
function estante(g,a) {
  const {r,o}=g,{cor,escuro,linha:f,contraste:b}=a;
  r(3,9,54,83,cor); r(0,8,60,4,escuro); r(1,8,58,1,f);
  for(const x of [3,52]) { r(x,2,5,94,cor); o(x+2,3,2,2,f); r(x+1,12,1,77,b); }
  for(const y of [15,34,53,72]) {
    r(6,y-1,48,17,escuro); r(6,y-1,48,2,tinta);
    r(3,y+16,54,2,cor); r(5,y+16,50,1,b);
    for(const x of [4,55]) r(x,y+7,1,3,f);
  }
  r(1,89,58,4,cor); r(1,91,58,1,f);
  for(let i=0;i<9;i++) r(23-2*i,i,14+4*i,1,cor);
  marca(g,a,27,1);
  for(const x of [15,44]) estrela(g,x,6,f);
}
function sofa(g,a) {
  const {r,o}=g,{cor,escuro,linha:f,contraste:b}=a;
  for(const x of [5,64]) r(x,31,4,9,escuro);
  for(const x of [16,36,56]) { o(x,14,13,13,f); o(x,15,12,13,cor); }
  r(5,14,62,21,cor); r(7,22,58,8,b); r(6,30,60,5,escuro); r(8,31,56,1,f);
  for(const x of [11,46]) {
    r(x,9,15,13,escuro); r(x+1,9,13,12,b); r(x+2,10,11,10,cor);
    marca(g,a,x+4,12);
  }
  for(const x of [0,62]) { r(x,17,10,18,cor); o(x+4,17,4,4,b); o(x+4,17,3,2,cor); r(x,31,10,1,f); }
  for(const y of [9,15]) for(const x of [30,36,42]) g.p(x,y,f);
}
function tapete(g,a) {
  const {r}=g,{cor,escuro,linha:f,contraste:b}=a;
  for(let y=0;y<30;y++) {
    const d=Math.floor((30-y)/5);
    r(d+4,y,78-2*d,1,[1,4,25,28].includes(y)?f:y<5||y>24?escuro:cor);
    if(y%3===0) { r(d,y,4,1,b); r(82-d,y,4,1,b); }
    r(d+6,y,1,1,f); r(79-d,y,1,1,f);
  }
  for(const x of [17,68]) { losango(g,x,15,7,b); losango(g,x,15,4,escuro); estrela(g,x,15,f); }
  for(const x of [28,56]) for(const y of [8,21]) estrela(g,x,y,b);
  marca(g,a,36,8,2);
}
function losango(g,x,y,d,c) {
  for(let j=-d;j<=d;j++) g.r(x-d+Math.abs(j),y+j,1+2*(d-Math.abs(j)),1,c);
}
function lampiao(g,a) {
  const {r,o}=g,{cor,escuro,linha:f}=a;
  o(13,4,4,4,f); o(13,4,2,2,escuro);
  for(let y=0;y<7;y++) r(11-y*2,y+6,5+y*4,1,y===6?f:cor);
  r(3,13,21,21,escuro); r(5,13,17,18,luz); r(8,13,11,18,'#fffbd8');
  marca(g,a,10,18,1,cor);
  for(const x of [2,23]) r(x,12,2,20,f);
  r(1,32,25,3,cor); r(2,33,23,1,f); r(4,35,19,2,escuro);
}
function cama(g,a) {
  const {o,r}=g,{cor,escuro,linha:f,contraste:b}=a;
  o(24,10,23,10,escuro); o(24,10,21,8,cor); o(24,11,18,6,papel);
  o(24,10,14,4,b); r(1,11,47,6,cor); r(3,17,43,2,escuro);
  for(let x=5;x<46;x+=5) r(x,12,2,4,f);
  o(24,15,6,5,escuro); marca(g,a,21,12);
}
function flamula(g,a) {
  const {r}=g,{cor,escuro,linha:f,contraste:b}=a;
  r(0,1,36,2,f); r(3,0,30,41,cor);
  for(let i=0;i<14;i++) r(3+i,40+i,30-i*2,1,cor);
  for(const x of [5,29]) r(x,0,2,40,b);
  for(const y of [4,37]) r(5,y,26,1,f);
  marca(g,a,8,11,3); estrela(g,18,43,f);
}
function mesa(g,a) {
  const {r,o}=g,{cor,escuro,linha:f,contraste:b}=a;
  for(const x of [3,38]) { r(x,6,5,27,cor); r(x,29,5,3,f); }
  r(1,3,45,17,escuro); r(3,6,41,11,cor); r(23,6,1,11,escuro);
  for(const x of [17,30]) o(x,11,1,1,f);
  for(const x of [6,34]) marca(g,a,x,8,1,b);
  r(0,0,47,5,cor); r(1,0,45,2,b); r(1,4,45,1,f);
  r(4,24,39,3,cor); r(10,20,11,4,f); r(24,21,13,3,b);
}
// Each record owns its drawing and placement. All variants are individually usable and saved by stable ID.
const parede = {onde:'parede'}, solto = {solto:true};
function item(a, id, nome, preco, w, h, pintar, props = solto) {
  a.itens[id] = {nome, preco, w, h, pintar, ...props};
}
for(const a of Object.values(AMBIENTES)) {
  const por = (k,n,p,w,h,f,props) => item(a,k+'-'+a.id,n+' '+a.nome,p,w,h,f,props);
  por('estante','Estante',240,60,96,estante,{estante:1});
  por('sofa','Sofá',180,72,40,sofa,{});
  por('mesa','Aparador',120,47,33,mesa,{});
  por('cama-pet','Caminha',90,49,21,cama,{});
  por('lampiao','Lampião',110,27,37,lampiao,{...solto,luz:21,apagar:{[luz]:'#977e73','#fffbd8':'#b7a192'}});
  por('tapete-trama','Tapete tecido',100,86,30,tapete,{onde:'tapete'});
  por('bandeira','Estandarte',90,36,54,flamula,parede);
  for(const redonda of [false,true]) {
    por(redonda?'janela-redonda':'janela-arco',redonda?'Janela redonda':'Janela em arco',160,62,57,
      (g,a,t,fechada)=>vista(g,a,t,redonda,fechada),{...parede,cortina:true});
  }
}
export function montarAmbientes({J,tom}) {
  const itens = {};
  for (const ambiente of Object.values(AMBIENTES)) {
    const a = {...ambiente, escuro:tom(ambiente.cor,-.42)};
    for (const [id,{w,h,pintar,...props}] of Object.entries(a.itens)) {
      itens[id] = {...props,f:(hora,q,min,fechada)=>J(w,h,g=>pintar(g,a,hora,fechada))};
    }
  }
  return itens;
}

// Keepsakes. Each set has five silhouettes of its own.
const objeto = (tema,id,nome,w,h,pintar,efeito,props=solto,preco=100) =>
  item(AMBIENTES[tema],id,nome,preco,w,h,pintar,{...props,efeito});
const rosa = (g,x,y) => {
  g.o(x,y,4,4,'#942843'); g.o(x-1,y-1,3,3,vermelho); g.r(x-2,y-2,4,1,'#ff968b'); g.p(x,y,'#741b40');
};
const pedra = (g,x,y,c) => { losango(g,x,y,5,ouro); losango(g,x,y,4,c); g.r(x-2,y-1,2,2,papel); };
const rodas = (g,x,y) => { g.o(x,y,7,7,tinta); g.o(x,y,5,5,metal); g.o(x,y,3,3,tinta); g.p(x,y,papel); };

objeto('acotar','harpa-corte','Harpa das cortes',35,45,(g,a)=>{
  for(let i=0;i<7;i++) {
    const d=6+i*3;
    g.r(d,8+i,1,30-i*3,papel);
    g.r(d,8+i,3,3,ouro);
  }
  for(let i=0;i<29;i++) g.r(3+i,37-Math.floor(i*.85),4,5,ouro);
  g.r(2,4,4,36,ouro); g.r(3,6,1,31,luz); g.r(0,40,17,5,a.cor);
  g.o(5,5,5,5,ouro); g.o(5,5,3,3,a.cor); estrela(g,5,5);
  g.o(30,11,4,4,ouro); g.o(30,11,2,2,a.contraste); g.r(5,5,4,5,ouro);
},'notas',{},150);
objeto('acotar','espelho-rosas','Espelho de espinhos e rosas',35,48,(g,a)=>{
  for(const [w,h,c] of [[16,23,ouro],[14,21,verde],[12,19,metal],[10,18,'#6b83aa']]) g.o(17,24,w,h,c);
  for(let i=0;i<12;i++) g.r(10+i,26-i,i<8?3:2,1,papel);
  for(const [x,y] of [[5,10],[12,5],[20,4],[27,37],[19,43],[10,40]]) rosa(g,x,y);
  estrela(g,23,25);
},'folhas',parede,140);
objeto('acotar','caldeirao-estelar','Caldeirão de estrelas',38,32,(g,a)=>{
  g.o(18,21,18,10,tinta); g.o(18,20,15,9,a.cor); g.o(18,14,18,5,ouro); g.o(18,14,16,4,a.contraste);
  for(const [x,y] of [[8,9],[17,3],[22,13],[28,6],[13,14]]) estrela(g,x,y,luz);
  marca(g,a,15,21);
},'bolhas');
objeto('acotar','livro-da-casa','Livro da casa encantada',38,28,(g,a)=>{
  for(const x of [0,19]) {
    g.r(x,4,19,24,a.cor); g.r(x+1,2,17,23,'#dbb692'); g.r(x+2,0,15,23,papel);
    for(let j=0;j<5;j++) g.r(x+4,5+3*j,11-j%2*3,1,a.escuro);
  }
  g.r(17,0,4,25,ouro); g.r(25,11,3,17,vermelho); rosa(g,26,11);
},'cartas');
objeto('acotar','frasco-estrelas','Frasco de luz estelar',24,34,(g,a)=>{
  g.r(8,0,8,6,ouro); g.r(6,5,12,11,metal); g.o(11,21,11,12,metal); g.o(11,22,9,10,a.cor);
  g.r(4,18,2,7,papel); g.r(6,7,12,2,ouro); estrela(g,14,18); estrela(g,10,26,luz);
},'brilho');

objeto('tog','trono-galhos','Trono de galhadas',48,61,(g,a)=>{
  for(const d of [-1,1]) {
    for(let i=0;i<3;i++) {
      const x=24+d*(5+i);
      linha(g,ouro,x,22,x+d*11,12,x+d*14,2);
      linha(g,ouro,x+d*9,15,x+d*6,5);
    }
    g.r(22+d*15,39,5,22,a.escuro);
  }
  g.r(8,18,32,30,a.escuro); g.r(11,19,26,26,a.cor);
  marca(g,a,17,22,2); g.r(6,40,36,8,a.contraste); g.r(7,47,34,2,ouro);
  for(const x of [3,39]) { g.r(x,34,6,16,a.escuro); g.o(x+2,34,3,3,ouro); }
},null,{},220);
objeto('tog','laminas-duplas','Adagas cruzadas',39,39,(g,a)=>{
  g.o(19,19,17,17,ouro); g.o(19,19,16,16,a.cor);
  for(const d of [-1,1]) {
    for(let i=-16;i<=17;i++) {
      const x=19+d*i, y=19+i;
      g.r(x-2,y,5,1,i>7?tinta:metal);
      g.r(x,y,2,1,i>7?ouro:papel);
    }
    linha(g,ouro,20+d*2,33,20+d*14,21);
    g.o(19+d*16,35,3,3,ouro);
  }
},'brilho',parede);
objeto('tog','chaves-antigas','Três chaves antigas',35,37,(g,a)=>{
  g.o(17,9,10,9,ouro); g.apaga(10,3,15,12);
  for(const [x,y,c] of [[6,10,metal],[26,10,'#bd7352'],[16,16,ouro]]) {
    g.o(x,y,5,5,c); g.o(x,y,3,3,a.escuro); g.r(x-1,y+4,3,17,c);
    g.r(x,y+14,6,2,c); g.r(x,y+18,6,3,c); g.p(x,y,papel);
  }
},'moedas',parede);
objeto('tog','coroa-fogo','Coroa de fogo',34,24,(g,a)=>{
  for(const x of [2,9,16,23,30]) {
    const h=2+Math.floor(Math.abs(16-x)*.6);
    for(let y=h;y<18;y++) g.r(x-Math.min(2,(y-h)>>1),y,Math.min(5,1+2*((y-h)>>1)),1,ouro);
    g.o(x,h,1,2,vermelho);
  }
  g.r(0,15,34,9,ouro); g.r(1,17,32,4,'#ac612c'); pedra(g,16,17,vermelho);
  for(const x of [4,28]) estrela(g,x,19);
},'fogo');
objeto('tog','escudo-cervo','Escudo do cervo branco',36,43,(g,a)=>{
  for(let y=0;y<43;y++) {
    const d=Math.max(0,Math.floor((y-25)*.97));
    g.r(d,y,36-d*2,1,ouro);
    if(y>2 && y<40) g.r(d+3,y,30-2*d,1,a.cor);
  }
  marca(g,a,7,8,3,papel); estrela(g,17,32);
},'folhas',parede);

objeto('crescente','som-neon','Caixa de som da boate',41,30,(g,a)=>{
  g.r(10,0,21,9,tinta); g.apaga(13,3,15,5); g.r(0,7,41,23,a.cor); g.r(2,9,37,19,tinta);
  for(const x of [10,30]) {
    for(const [d,c] of [[7,a.contraste],[6,a.cor],[4,tinta],[2,a.linha]]) g.o(x,19,d,d,c);
  }
  for(let x=14;x<28;x+=3) g.r(x,9,2,2,a.linha);
},'notas');
objeto('crescente','celular-lua','Celular de lua',16,28,(g,a)=>{
  g.r(0,0,16,28,tinta); g.r(2,2,12,22,a.cor); g.r(5,1,6,1,metal); g.r(6,25,4,1,papel);
  marca(g,a,5,6); for(const x of [3,7,11]) g.r(x,19,2,2,a.contraste);
},'notas');
objeto('crescente','patins-neon','Patins de neon',33,27,(g,a)=>{
  g.r(3,0,13,19,a.contraste); g.r(3,11,21,10,a.contraste); g.o(24,16,7,5,a.contraste);
  g.r(2,18,31,4,a.cor); g.r(2,20,31,1,a.linha); g.r(2,1,14,3,a.cor);
  for(let i=0;i<4;i++)g.r(11+i*2,5+i*3,6,1,papel);
  for(const x of [7,17,27]) { g.o(x,24,2,2,tinta); g.p(x,24,a.linha); }
},'neve');
objeto('crescente','sabre-estelar','Sabre de luz estelar',20,51,(g,a)=>{
  for(let i=0;i<38;i++){
    const d=Math.min(3,i>>1); g.r(10-d,i,1+d*2,1,a.linha); g.p(10,i,papel);
  }
  g.r(0,36,20,3,a.cor); g.r(8,39,5,11,tinta); g.r(7,48,7,3,a.contraste);
  pedra(g,10,38,a.contraste); estrela(g,10,13);
},'brilho',parede);
objeto('crescente','letreiro-eclipse','Letreiro de eclipse',44,37,(g,a)=>{
  g.o(21,18,18,18,tinta); g.o(21,18,15,15,a.contraste); g.o(21,18,13,13,a.cor);
  g.o(24,15,10,10,tinta); linha(g,a.linha,0,28,43,8); linha(g,papel,0,29,43,9);
  estrela(g,10,10,luz); estrela(g,34,24);
},'brilho',{...parede,luz:18,apagar:{'#fa8ec3':'#816482','#80f2f5':'#638394',[papel]:metal,[luz]:metal}},150);

objeto('mitos','camiseta-laranja','Camiseta do acampamento',38,35,(g,a)=>{
  g.r(9,2,20,33,a.contraste); g.r(0,4,38,11,a.contraste); g.r(6,2,26,3,a.contraste);
  g.r(0,13,9,2,a.cor); g.r(29,13,9,2,a.cor); g.r(10,32,18,2,a.cor);
  g.o(19,3,5,3,a.cor); g.apaga(16,0,7,4); marca(g,a,12,11,2,a.escuro);
},'brilho',parede);
objeto('mitos','caneta-lamina','Caneta e lâmina de bronze',34,42,(g,a)=>{
  g.r(3,11,6,28,a.cor); g.r(2,8,8,10,metal); g.r(4,39,4,3,ouro); g.r(8,10,1,13,papel);
  for(let y=0;y<30;y++) {
    const d=Math.min(4,y>>1);
    g.r(23-d,y,2*d+1,1,'#b16937'); g.r(23-d,y,d+1,1,ouro); g.p(23,y,luz);
  }
  g.r(13,28,21,4,ouro); g.r(21,32,5,9,a.cor); g.r(19,39,9,3,ouro);
},'brilho',parede);
objeto('mitos','gole-azul','Milk-shake azul',23,35,(g,a)=>{
  g.r(14,0,3,16,vermelho); g.r(1,13,21,6,metal); g.r(3,17,17,17,metal); g.r(5,17,13,15,'#3d93dc');
  for(const [x,y] of [[5,12],[16,11],[11,8]])g.o(x,y,5,4,papel);
  g.o(8,5,3,3,vermelho); marca(g,a,8,21);
},'bolhas');
objeto('mitos','mini-trirreme','Galé de bronze',45,38,(g,a)=>{
  g.r(22,1,2,30,tinta);
  for(let y=0;y<22;y++) {
    const d=Math.floor(3*Math.sin(y*.15)); g.r(9-d,y+4,28,1,y%6<2?a.contraste:papel);
  }
  marca(g,a,16,11,1,a.escuro);
  for(let i=0;i<9;i++) g.r(i*2,27+i,45-i*4,1,i<3?ouro:'#884331');
  for(let x=13;x<33;x+=5) linha(g,metal,x,29,x-6,37);
},'bolhas');
objeto('mitos','sandalia-alada','Sandália alada',38,27,(g,a)=>{
  for(let i=0;i<4;i++) {
    linha(g,metal,16,13+i*2,2+i*2,i*4); linha(g,papel,16,14+i*2,2+i*2,i*4+1);
  }
  g.r(9,22,29,5,'#8b502e'); g.r(9,21,29,2,ouro); g.r(11,8,5,15,ouro);
  g.r(11,12,11,3,ouro); linha(g,ouro,17,13,28,22); g.r(28,18,4,5,ouro);
},'pegadas');
objeto('vilao','tinteiro-maldicao','Tinteiro de maldições',29,31,(g,a)=>{
  g.r(1,18,20,13,tinta); g.r(4,14,14,6,a.cor); g.r(3,13,16,3,ouro); marca(g,a,8,21);
  for(let i=0;i<14;i++) {
    const d=Math.min(4,i,14-i); g.r(25-i-d,i,2*d+1,1,a.contraste); g.p(25-i,i,ouro);
  }
},'cartas');
objeto('vilao','porta-proibida','Porta do gabinete',44,68,(g,a)=>{
  g.o(21,21,21,21,a.escuro); g.r(0,21,43,47,a.escuro);
  g.o(21,22,17,17,a.cor); g.r(4,22,35,46,a.cor);
  for(const x of [6,23]) for(const y of [24,45]) { g.r(x,y,14,18,a.escuro); g.r(x+1,y+1,12,16,a.cor); }
  marca(g,a,15,8,2); g.o(32,42,3,3,ouro); g.p(31,41,papel); g.r(0,66,44,2,tinta);
},'cartas',{...parede,fixo:true},180);
objeto('vilao','carimbo-negado','Carimbo de recusa',23,25,(g,a)=>{
  g.r(9,6,5,14,tinta); g.o(11,6,6,6,a.cor); g.o(10,4,3,2,a.contraste);
  g.r(3,16,17,4,ouro); g.r(0,19,23,4,tinta); g.r(1,23,21,2,vermelho);
},'cartas',solto,70);
objeto('vilao','bandeja-cartas','Correspondência urgente',35,24,(g,a)=>{
  g.r(0,10,35,14,a.cor); g.r(2,11,31,8,tinta);
  for(let i=0;i<4;i++) {
    g.r(5+i%2*3,i*4,23,7,i%2?papel:'#e1b087'); g.r(7+i%2*3,i*4,9,1,a.cor);
  }
  g.r(0,18,35,6,a.cor); g.r(8,19,19,4,ouro); g.o(17,12,4,4,vermelho); g.p(16,11,papel);
},'cartas');
objeto('vilao','maquina-fortaleza','Máquina de memorandos',40,31,(g,a)=>{
  g.r(8,0,24,17,papel); for(let y=3;y<10;y+=3)g.r(11,y,15-y%4,1,tinta);
  g.r(0,12,40,4,tinta); g.r(4,14,32,14,a.cor); g.r(1,18,38,13,a.contraste);
  for(let x=4;x<37;x+=5)for(const y of [20,24]){g.r(x,y,3,3,tinta);g.p(x+1,y,ouro);}
  g.r(11,28,18,2,tinta);
},'cartas');

objeto('crepusculo','moto-floresta','Moto da floresta',48,29,(g,a)=>{
  for (const x of [7,40]) rodas(g,x,21);
  for(const d of [0,1,2]) {
    linha(g,metal,7,21+d,19,10+d,26,21+d,7,21+d);
    linha(g,metal,40+d,21,29+d,2,24+d,2);
  }
  g.o(24,13,8,5,a.contraste); g.r(22,9,7,1,papel); g.r(5,8,14,5,tinta);
  g.o(35,7,3,3,ouro); g.o(36,6,2,2,luz); g.r(16,17,9,6,tinta);
},'vapor',{},160);
objeto('crepusculo','luva-beisebol','Luva e bola de beisebol',33,26,(g,a)=>{
  for(let i=0;i<4;i++) {g.o(5+i*5,10,3,8-i%2,'#a75535'); g.r(4+i*5,6,2,7,'#eea566');}
  g.o(13,17,12,8,'#b46643'); g.o(14,16,8,6,'#844031'); g.o(24,12,8,8,papel);
  for(const x of [20,28]) for(let y=7;y<18;y+=3)g.r(x,y,2,1,vermelho);
},'pegadas');
objeto('crepusculo','xadrez-eclipse','Xadrez do eclipse',44,34,(g,a)=>{
  for(let x=0;x<8;x++)for(let y=0;y<4;y++)g.r(2+x*5,19+y*3,5,3,(x+y)%2?tinta:papel);
  g.r(0,31,44,3,a.escuro);
  for(const [x,y,c] of [[13,5,papel],[30,15,vermelho]]) {
    g.o(x,y,4,4,c); g.r(x-2,y,5,24-y,c); g.r(x-5,21,11,3,c); g.r(x-7,24,15,3,c);
    g.r(x-4,y+5,9,2,c);
  }
  for(const x of [8,12,16])g.r(x,0,3,5,papel);
},'brilho');
objeto('crepusculo','pendente-lua','Pendente da lua nova',29,45,(g,a)=>{
  g.o(14,14,14,14,'#a16145'); g.o(14,14,12,12,a.cor);
  for(let i=0;i<8;i++) linha(g,papel,14+Math.round(12*Math.cos(i*Math.PI/4)),14+Math.round(12*Math.sin(i*Math.PI/4)),14+Math.round(12*Math.cos((i+3)*Math.PI/4)),14+Math.round(12*Math.sin((i+3)*Math.PI/4)));
  for(const x of [6,14,22]) {
    const y=x===14?39:34;
    g.r(x,24,1,y-24,ouro); g.o(x,y,2,5,x===14?a.contraste:metal); g.r(x,y-3,1,7,papel);
  }
  pedra(g,14,14,a.contraste);
},'brilho',parede);
objeto('crepusculo','flores-clareira','Flores da clareira',36,30,(g,a)=>{
  for(let i=0;i<9;i++) {
    const x=3+i*3, y=4+i*7%11; linha(g,verde,x,y,17,25);
    for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2]])g.o(x+dx,y+dy,1,1,i%2?'#b891de':papel);
    g.p(x,y,ouro);
  }
  g.r(6,20,23,10,'#a87552'); g.r(4,19,27,3,'#e4ae75'); for(let x=8;x<29;x+=4)g.r(x,22,1,7,'#73463b');
},'folhas');

objeto('magia','gaiola-torre','Gaiola da torre',28,43,(g,a)=>{
  g.o(13,3,3,3,ouro); g.apaga(12,2,3,3);
  for(let i=0;i<3;i++) linha(g,ouro,1+i,38,1+i,18,5+i,10,13,6,22-i,10,26-i,18,26-i,38);
  for(let x=5;x<26;x+=4)g.r(x,12,1,26,ouro);
  g.r(0,16,28,2,ouro); g.r(0,37,28,6,a.cor); g.r(0,38,28,1,ouro); g.r(7,27,15,2,a.contraste);
},'pegadas');
objeto('magia','mala-estacao','Mala da estação',42,29,(g,a)=>{
  g.r(13,0,16,9,ouro); g.apaga(16,2,10,5); g.r(0,6,42,23,'#80462b'); g.r(0,7,42,2,a.contraste);
  g.r(0,14,42,2,tinta); for(const x of [5,32]) {g.r(x,6,5,23,a.cor); g.r(x,12,5,6,ouro); g.r(x+1,14,3,2,tinta);}
  g.r(16,11,10,9,ouro); g.r(20,14,2,4,tinta); g.r(26,19,6,7,papel);
},'cartas');
objeto('magia','areia-tempo','Medalhão do tempo',31,36,(g,a)=>{
  g.o(15,20,15,15,ouro); g.o(15,20,13,13,a.cor); g.o(15,20,11,11,ouro); g.o(15,20,10,10,a.escuro);
  linha(g,ouro,8,0,15,6,22,0);
  for(let i=-6;i<=6;i++)g.r(15-Math.abs(i),20+i,Math.abs(i)*2+1,1,i<0?metal:luz);
  for(const y of [13,27])g.r(8,y,15,2,ouro);
},'brilho',parede);
objeto('magia','doces-sortidos','Pote de doces sortidos',25,31,(g,a)=>{
  g.r(3,5,19,26,metal); g.o(12,19,12,11,metal);
  for(let i=0;i<34;i++)g.o(5+i*7%15,12+i*11%16,2,2,[vermelho,verde,ouro,'#72479c',papel][i%5]);
  g.r(1,4,23,4,a.cor); g.r(3,5,19,1,ouro); g.o(12,2,3,2,ouro); g.r(4,10,2,10,papel);
},'afeto');
objeto('magia','correio-torre','Correio da torre',38,32,(g,a)=>{
  for(const [x,y,c] of [[1,0,'#cf9352'],[11,6,'#ebbf84'],[2,14,papel]]) {
    g.r(x,y,27,18,c); linha(g,a.cor,x,y,x+13,y+11,x+26,y); g.o(x+13,y+10,3,3,vermelho); g.p(x+12,y+9,luz);
  }
},'cartas',parede);
