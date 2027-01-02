// Small illustrations for the shop. Draw in whole pixels before spr adds the outer contour.
const ouro = '#efae39', luz = '#fff2a8', bronze = '#ac5c28', tinta = '#39202b', creme = '#fff1d1';

function linha(g, cor, ...pontos) {
  for (let i = 2; i < pontos.length; i += 2) {
    const x = pontos[i - 2], y = pontos[i - 1], dx = pontos[i] - x, dy = pontos[i + 1] - y;
    const n = Math.max(1, Math.abs(dx), Math.abs(dy));
    for (let j = 0; j <= n; j++) g.p(x + Math.round(dx * j / n), y + Math.round(dy * j / n), cor);
  }
}

function brilho(g, x, y, c = luz) {
  g.r(x - 1, y, 3, 1, c);
  g.r(x, y - 1, 1, 3, c);
  g.p(x, y, '#ffffff');
}

function moedas(g, x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = y - 2 * i, b = x + i % 2;
    g.r(b, a, 6, 1, bronze);
    g.r(b, a - 1, 6, 1, ouro);
    g.r(b + 1, a - 1, 2, 1, luz);
    g.p(b + 1, a, '#dc8428');
  }
}

export function dragao(g, q) {
  const { p, r, o, m } = g;
  const vinho = '#78212a', rubi = '#ad2923', fogo = '#df4423', cobre = '#ff8541';
  // Gold under the chin, with a few loose coins beyond the tail.
  o(30, 27, 28, 4, bronze);
  o(30, 26, 28, 4, ouro);
  for (const [x, y, n] of [[3,29,2],[10,30,2],[17,31,3],[24,30,1],[50,30,2],[56,29,1]]) moedas(g,x,y,n);
  const dy = q % 2;
  o(34, 18 + dy, 19, 10, vinho);
  o(33, 17 + dy, 18, 9, fogo);
  o(33, 20 + dy, 17, 7, rubi);
  o(29, 22, 12, 4, '#f8993b');
  for (let x = 21; x < 37; x += 4) linha(g, bronze, x,21, x+2,24, x+2,25);
  // Folded wing, membrane and ribs.
  m(18, dy, [
    '..............h',
    '.............hh',
    '............hcfrrrr',
    '...........hcffffffrrr',
    '..........hcfffrfffffrrr',
    '.........hcfrrrwrfffrrffrr',
    '........hcfrrfrwwrrfffrrffrr',
    '...g...hcfrffwrwwwwrrfffrrffr',
    '...gg.hcfrrfwwrwwwwwwrrfffrffr',
    '..ghghcfrrfwwwrwwwwwwwwrfffrffr',
    '..ggcfrrrfwwwwrwwwwwwwwwrfffrffr',
    '.gcffrrrfwwwwwrwwwwrrrrrwrfffrfr',
    'gcffrrrfwwwwwrrwrrrfffffrrrffrffr',
    'cffrrrfwwwwrrffrffffrrrrrrrrffrfr',
    'ffrrrfwwwrrfffffrrrrwwwwwwwrrfrfr',
    'frrrfwwrrffrrrffrww.........wrfrfr',
    'rrrfwrrffrrwwwwrfwr...........wrrr',
    'rrfrrffrrw......wrw............wrw',
    'rfrffrrw.........ww.............ww',
    'rffrrw',
    'rrww',
  ], { h: luz, c: cobre, f: fogo, r: rubi, w: vinho, g: ouro });
  linha(g, '#581c24', 21, 20+dy, 29, 15+dy, 34, 18+dy, 38, 14+dy, 44, 15+dy, 51, 19+dy);
  linha(g, cobre, 23, 14+dy, 32, 4+dy, 42, 8+dy, 48, 14+dy);
  // Tail winds back in front of the wing.
  m(26, 17, [
    '.......................rccffrrw',
    '........................rfcffrrw',
    '.........................rfcffrw',
    '.........................rfcffrrw',
    '.........................rfcffrrw',
    '.......................rrfcffrrrw',
    '.....................rrfccfffrrww',
    '...g.............rrrffccffffrrww',
    '..ggggg....rrrrffcccccffffrrrww',
    '.ghgggggggfccccccffffffrrrrwww',
    'gggggggbbrfffffffffrrrrrwwww',
    '...ggbb..wrrrrrrrrrwwwwww',
    '.....b.....wwwwwwww',
  ], { c: cobre, f: fogo, r: rubi, w: vinho, g: ouro, b: bronze, h: luz });
  // Swept horns, closed eyelid, cheek frill and a relaxed lower jaw.
  m(1, 8, [
    '.................h',
    '................hg.....h',
    '...............hgg...hhg',
    '.............hhggb.hhgg',
    '............hgggbhhgggb',
    '..........ccffrbggggbb..c',
    '........ccfffffrrbbbfccc',
    '.......cffffffffrffcffr',
    '......cffccffffrrffrrw',
    '.....cfffccccfrrffrrrccc',
    '..cccffkkffffkkrrfrrrff',
    '.cffffffkkkkkkfrrrwwwr',
    'cfffffffffffffrrrggb',
    'fkkfffffffccfrrrggb',
    'ffrrrrrrrrrffrrgbb',
    'rwwwwwwwwwwwrrrww',
    '.gghgggghgggbbw',
    '..bbbbbbbbbbww',
  ], { c: cobre, f: fogo, r: rubi, w: vinho, k: tinta, g: ouro, b: bronze, h: luz });
  o(23, 24, 5, 3, vinho);
  o(23, 23, 4, 3, fogo);
  for (const x of [19,22,25]) { r(x,25,2,2,ouro); p(x,25,creme); p(x-1,27,bronze); }
  for (const [x,y] of [[15,16],[17,17],[29,18],[31,17],[42,18],[45,19],[48,18]]) r(x,y,2,1,cobre);
  linha(g, tinta, 8,17, 10,19, 13,19, 15,17);
  linha(g, vinho, 18,14, 16,18, 17,21, 14,24);
  for (const [x,y] of [[14,28],[30,30],[52,28],[57,26],[8,31]]) r(x,y,2,1,luz);
  if (q % 2) {
    brilho(g,55,26);
    r(2,15,2,1,'#ebd8c1'); p(1,14,creme); r(2,12,3,1,'#ebd8c1');
  } else brilho(g,15,28);
}

export function porta(g) {
  const { r, o, p } = g;
  const ferro = '#343731';
  o(24,25,24,24,'#73503c');
  o(24,24,24,24,'#bc8858');
  for (let i = 0; i < 22; i++) {
    const a = i * Math.PI / 11;
    linha(g, '#8e5737', ...[21,24].flatMap(d => [24 + Math.round(d*Math.cos(a)), 24 + Math.round(d*Math.sin(a))]));
  }
  o(24,25,21,21,'#482e23');
  for (let x = -19; x <= 19; x++) {
    const h = Math.round(Math.sqrt(19.35**2 - x*x)), j = (x+20)%6;
    r(24+x,25-h,1,h*2+1, j === 0 ? '#164338' : j === 1 ? '#57995b' : '#2c7247');
    r(24+x,25-h,1,2,'#194638');
    p(24+x,25+h,'#52a05b');
  }
  for (const y of [16,34]) {
    r(8,y,10,2,ferro); r(13,y-1,2,4,ferro);
    r(18,y-1,2,4,ferro); p(20,y,ferro); p(11,y,'#b19b68');
  }
  o(24,25,4,4,ferro); o(24,25,3,3,bronze); o(24,24,3,2,ouro); r(22,23,3,1,luz);
  r(8,45,33,4,'#876750'); r(8,45,33,1,'#edc99a');
  r(4,48,41,4,'#695040'); r(4,48,41,2,'#cba481');
  for (const x of [4,44]) {
    for (const [dx,y] of [[1,45],[0,40],[4,43],[2,36],[6,46]]) {
      const u = x === 4 ? x+dx : x-dx;
      o(u,y,3,3,'#39552b'); o(u,y-1,2,2,'#729432'); p(u-1,y-2,'#b5c552');
    }
    for (const [dx,y] of [[-1,42],[1,37],[3,45]]) brilho(g,x+dx,y,dx === 1 ? '#f79869' : '#ffdb5d');
  }
}

export function rosa(g) {
  const { o,r,p,m } = g;
  o(13,2,2,2,ouro); p(12,1,luz);
  for (const [i,c] of ['#9bd1da','#eefdfa','#83b8c3','#bde1df'].entries()) {
    o(13,15,11-i,11-i,c); r(2+i,15,23-2*i,21,c);
  }
  o(13,35,11,3,'#487580'); o(13,34,9,2,'#6e9956');
  linha(g,'#346338',13,34, 14,27, 12,23, 13,17);
  m(6,8,[
    '......rrrrr',
    '....rrhpppprr',
    '...rphhrrrrpr',
    '.rrrprrppprrrr',
    '.rppprprrrrrpr',
    '.rrpprrrrppprr',
    '..rprppppprrr',
    '..rrprrrrprrr',
    '...rrrprrrrb',
    '....brrrrbb',
    '.....gbbbg',
    '......ggg',
    '............gg',
    '...........glg',
    'gg........gllg',
    'glgg.....glgg',
    '.gllgg..ggg',
    '..gggggg',
  ],{r:'#c5233b',b:'#81223a',p:'#ff5b56',h:'#ffb48a',g:'#326444',l:'#84b44c'});
  r(5,14,1,9,'#f2ffff'); r(6,11,1,3,creme); r(21,26,1,6,'#eaffff');
  brilho(g,19,9,creme); p(7,26,creme);
  r(17,33,3,1,'#ca263d'); r(18,32,2,1,'#ff6b64');
  r(1,36,25,4,'#67342c'); r(1,36,25,1,ouro); r(3,37,21,1,'#ad5833');
  r(0,40,27,2,'#9d502e'); r(0,40,27,1,ouro);
}

export function raposa(g) {
  const {m,r,o} = g;
  const pal = { c:'#ffac48', f:'#ee7024', s:'#b7451e', w:creme, b:'#eda96e', k:tinta };
  o(19,21,10,6,pal.s); o(19,19,9,6,pal.f);
  o(13,21,4,5,creme);
  for (const x of [8,14,22]) { r(x,24,3,5,tinta); r(x-1,28,3,1,tinta); }
  m(21,4,[
    '.................w',
    '...............www',
    '.............wwwww',
    '...........wwwwwww',
    '..........wwwwwwww',
    '.........wwwwwwwww',
    '........wwfwwwwwww',
    '........wffwwffwwb',
    '.......cfffwffffwb',
    '.......cfffffffffb',
    '.......cfffffffffs',
    '......ccfffffffffs',
    '......cfffffffffss',
    '.....ccfffffffffss',
    '....ccfffffffffss',
    '...ccfffffffffsss',
    '..ccffffffffffss',
    '.ccffffffffffss',
    '.cffffffffffss',
    'sffffffffffss',
    'ssfffffffsss',
    '..ssssssss',
  ],pal);
  m(0,0,[
    '..k..............k',
    '..kk............kk',
    '..kfk..........kfk',
    '..fssk........kssf',
    '..fwssk......ksswf',
    '..fwwssccccccsswwf',
    '..fwwccffffffccwwf',
    '..ffccffffffffccff',
    '..fccffffccffffccf',
    '..fcfffffccffffffs',
    '.ffffkkffffffkkfffs',
    '.fwwwkkffffffkkwwwf',
    'wwwwwkkffffffkkwwwww',
    '.wwwwwwfffffffwwwww',
    '..wwwwwwffffwwwwww',
    '.wwwwwwwwkkwwwwwwww',
    '...bwwwwkkkkwwwwb',
    '.....bwwwkkwwwb',
    '.......bwwwwb',
    '.........bb',
  ],pal);
}

export function coruja(g, q) {
  const {o,r,p} = g, neve = '#fffdf1', sombra = '#b5afb2', pena = '#e1dcd2';
  r(11,27,5,27,'#713b28'); r(12,29,2,25,'#ae7145');
  r(4,54,19,4,'#713b28'); r(4,54,19,1,'#cf9654');
  r(1,25,26,4,'#89472e'); r(1,25,26,1,'#cf9654');
  o(13,16,10,9,pena); o(13,16,7,8,neve);
  for (const x of [4,22]) {
    o(x,17,3,7,sombra); o(x,16,3,6,pena);
    for (let i=0;i<3;i++) r(x-1+i%2,14+i*3,2,1,'#8d8584');
  }
  o(13,8,11,8,pena); o(13,7,11,7,neve);
  for (const x of [8,18]) {
    o(x,8,4,4,pena); o(x,8,3,3,tinta);
    if (q%2) r(x-3,6,7,3,pena);
    else { o(x,8,3,2,ouro); o(x,8,1,2,tinta); p(x-1,7,neve); }
    r(x-2,25,4,2,bronze);
    for (const a of [-2,0,2]) r(x+a,24,1,3,ouro);
  }
  r(12,10,3,2,tinta); p(13,12,tinta);
  // Letter hanging from the beak.
  r(5,13,17,10,'#ac7342'); r(6,13,15,9,'#ffe7b4');
  linha(g,'#c58849',6,14,13,18,20,14); r(7,13,13,1,creme);
  o(13,18,2,2,'#9b2132'); p(12,17,'#ff8664');
}

export function chapeu(g) {
  const {o,r,m} = g;
  o(16,26,16,4,'#48272b'); o(16,25,16,4,'#8e5132');
  o(16,25,13,3,'#643326'); r(3,24,6,1,'#d68c50');
  m(5,0,[
    '.......hhaaa',
    '......haaaaba',
    '....hhaaaabbaa',
    '...haabbbaaabaa',
    '..haabbbaaabbaa',
    '.haabbbaaaabbbaa',
    'haabbbbaaahaaabaa',
    'abbb..haahhabbbba',
    'bb...haaaabbbbbbaa',
    'b...haaaabbaaahhha',
    '....aabbbbaaabbbaaa',
    '....abkkbbhhbkkaaba',
    '...habkkkkabkkkbaaba',
    '...haabkkbabkkbaaaba',
    '...haaaaaahbaaaaabba',
    '..haaaabbaaabbbabbbaa',
    '..aabbbbaahhaaaabbbaa',
    '..abbaaabbbbbbbbaaaaba',
    '.haaaabbkkkkkkkbbaaaba',
    '.haaabbkkkkkkkbbbaaaba',
    '.aabbbbaaaaaaaabbbbbba',
    'haaaaaaahhhhhhaaaaaabba',
    'haaabbbbbbbbaaaaaabbbba',
    'abbbbbbbbbbbbbbbbbbbbba',
    '.aaaahhaaaabbbbbbbbaaa',
    '...aaaaaaahhhhaaaaaa',
  ],{h:'#ce8852',a:'#935435',b:'#603022',k:'#351e25'});
  for(const x of [8,10,12]) r(x,21,1,2,'#e9ac62');
}

export function anel(g) {
  const { r, o, p } = g;
  // Velvet cushion and tassels.
  o(21,24,20,6,'#61243b'); o(21,22,20,5,'#ac2543');
  o(21,21,16,3,'#70233a');
  for (const x of [2,40]) {
    r(x-1,21,3,9,bronze); r(x-2,28,5,3,ouro);
    r(x-1,21,2,8,ouro); p(x-1,22,luz);
  }
  for (let x = 4; x <= 38; x++) {
    const y = 24 + Math.round(3*Math.sin((x-4)*Math.PI/34));
    p(x,y,ouro);
  }
  // Leave the centre open to the room behind it.
  for (let i = -13; i <= 13; i++) {
    const h = Math.round(7*Math.sqrt(1-(i/13.4)**2)), x = i+21;
    r(x,9-h,1,7,bronze); r(x,8-h,1,1,luz);
    r(x,9-h,1,1,ouro); r(x,13-h,1,1,ouro);
    r(x,8+h,1,7,bronze); r(x,8+h,1,5,Math.abs(i)>10 ? '#d47a1a' : ouro);
    p(x,8+h,luz); p(x,13+h,'#ffcd4c');
    if (i%3 === 0) { r(x,10+h,1,2,bronze); p(x+1,10+h,luz); }
  }
  brilho(g,12,3); brilho(g,29,16);
}

export function mapa(g) {
  const { r, p, o } = g, papel = '#efd292', sepia = '#925033';
  r(3,2,48,37,'#b97441'); r(4,2,46,35,papel);
  r(6,5,42,30,'#c18e55'); r(7,6,40,28,'#f6dca2');
  for (const y of [0,37]) {
    r(0,y+1,54,3,sepia); r(2,y,50,4,'#c0874b'); r(2,y,50,1,creme);
    r(4,y,46,3,papel); r(4,y,46,1,creme);
  }
  linha(g,'#589691',37,16,32,21,32,24,26,26,21,33);
  for (const [x,y,h] of [[24,18,5],[38,18,5],[31,17,10]]) {
    for(let i=0;i<h;i++) r(x-i,y-h+i,2*i+1,1,sepia);
    for(let i=1;i<h;i++) r(x-i+1,y-h+i,i,1,i<4?creme:'#d18b4a');
  }
  for (const [x,y] of [[11,28],[14,29],[17,28],[19,25],[23,24],[24,21],[27,20]]) r(x,y,2,1,'#a43728');
  for (const [x,y] of [[10,20],[14,18],[18,20],[13,22]]) {
    r(x,y,1,3,'#686035'); r(x-1,y+1,3,1,'#777041');
  }
  linha(g,'#a73520',28,17,31,20); linha(g,'#a73520',28,20,31,17);
  brilho(g,11,10,sepia);
  // Key fastened across the bottom corner.
  for (const [d,c] of [[2,bronze],[1,ouro],[0,luz]]) linha(g,c,37,28+d,51,14+d);
  for (const x of [45,48]) linha(g,bronze,x,23-(x-45),x+3,26-(x-45));
  for (const [radius,c] of [[5,sepia],[4,ouro],[2,papel]]) o(35,31,radius,radius,c);
  brilho(g,32,28);
}

export function ovos(g) {
  const {r,o,p} = g;
  o(25,28,25,5,'#654032'); o(25,27,25,4,'#a9773e');
  for(const [x,y,c,s,h] of [[25,11,'#38333c','#231f2a','#b64d37'],[10,17,'#418271','#194745','#a0cf83'],[40,17,'#f2ce8c','#b87c4d','#fff4d0']]) {
    for(let i=-11;i<=11;i++) {
      const w = Math.round((8.7+i/8)*Math.sqrt(1-(i/11.4)**2));
      r(x-w,y+i,2*w+1,1,s);
      r(x-w,y+i,2*w-1,1,c);
      if(i%3 === 0) for(let j=-w+2;j<w-1;j+=4) {
        const a = x+j+(i%2 ? 1:0);
        r(a-1,y+i,2,1,h); p(a,y+i+1,s);
      }
    }
    r(x-5,y-5,1,3,creme); p(x-4,y-6,creme);
  }
  for(let i=0;i<11;i++) {
    const y=26+Math.round(3*Math.sin(Math.PI*i/10));
    r(3+i*4,y,5,3,bronze); r(3+i*4,y+1,4,1,ouro); p(3+i*4,y,luz);
  }
}

export function esfera(g) {
  const {o,r,p,m} = g;
  for (const d of [-1,1]) {
    for(let i=0;i<5;i++) {
      const n = 18-i*2;
      for(let j=0;j<=n;j++) {
        const x = 27+d*(8+j), y = 14+i*3-Math.round(j*0.58+j*j/110);
        r(x,y,1,3,'#76879b'); r(x,y,1,2,j<4?'#b1cad2':'#edf3ef'); p(x,y,'#ffffff');
      }
    }
  }
  o(27,20,10,10,bronze); o(27,19,9,9,ouro); o(25,16,6,5,'#ffd85a');
  for(const d of [-1,1]) {
    linha(g,bronze,27+d*9,16,27+d*4,21,27+d*4,26);
    linha(g,luz,27+d*9,15,27+d*3,21,27+d*3,26);
    r(27+d*8,18,1,4,bronze);
  }
  m(25,18,['..h..','.hgh.','hgagh','.aga.','..a..'],{h:luz,g:ouro,a:bronze});
  brilho(g,23,14); brilho(g,44,6,creme);
}

export function velas(g, q) {
  const {r,p,o} = g;
  for(const [x,y,h] of [[4,12,11],[15,3,14],[26,16,12],[37,1,11],[48,10,13]]) {
    const f = (q+x)%2;
    r(x-2,y+6,5,h,'#ca8d57'); r(x-2,y+6,4,h-1,creme);
    r(x-2,y+6,1,h-2,'#fffeee'); r(x+1,y+7,1,4,'#efc582');
    r(x-2,y+7,5,1,'#edbd6c'); r(x,y+4,1,3,tinta);
    o(x,y+3,1,2,'#f18923'); p(x+f,y,'#ffbb35'); r(x,y+2,1,3,luz);
  }
  brilho(g,7,4); brilho(g,36,23); brilho(g,19,28);
}

export function expresso(g) {
  const {r,p,o} = g, escuro = '#332834', rubi = '#a8272c', vermelho = '#da4133';
  for(const [x,y,w] of [[20,6,4],[25,4,4],[32,3,5],[41,3,5]]) o(x,y,w,3,'#d7d5d3');
  r(22,3,6,2,creme); r(30,0,10,2,creme);
  r(9,13,40,14,escuro); r(13,9,6,6,escuro); r(11,8,10,3,escuro); r(12,10,8,1,ouro);
  r(13,13,24,13,rubi); r(13,14,24,3,vermelho); r(13,15,24,1,'#ff8656');
  for(const x of [14,23,32]) r(x,13,2,13,ouro);
  r(35,9,18,18,rubi); r(33,6,22,4,escuro); r(34,6,20,1,'#75616b');
  for (const x of [37,45]) { r(x,11,6,9,ouro); r(x+1,12,4,7,'#5a8494'); r(x+1,12,1,5,'#bae6ea'); }
  r(35,21,18,1,ouro); r(7,26,50,4,escuro); r(5,27,53,1,vermelho);
  r(6,17,4,7,bronze); r(6,18,3,4,luz); brilho(g,6,19);
  for (const [x,a] of [[12,4],[25,6],[41,6],[53,4]]) {
    o(x,32,a,a,escuro); o(x,32,a-2,a-2,vermelho); o(x,32,1,1,ouro);
  }
  r(24,33,19,2,'#c5bbc1'); p(25,33,creme); p(41,33,creme);
  for(let i=0;i<8;i++) r(7-i,30+i,i+2,1,i%2?rubi:vermelho);
  r(0,39,60,2,'#735044'); r(0,39,60,1,'#b48862');
}

export function relogio(g) {
  const {o,r,p} = g;
  for(let i=0;i<11;i++) {
    const x=17+i*3, y=9+Math.round(8*Math.sin(i*Math.PI/10))-Math.floor(i*0.7);
    o(x,y,2,2,bronze); o(x,y,1,1,ouro); p(x,y-1,luz);
  }
  o(17,6,5,5,bronze); o(17,6,4,4,ouro); g.apaga(15,4,5,5);
  r(14,9,7,4,bronze); r(14,10,7,1,luz);
  for(const [a,c] of [[17,bronze],[16,ouro],[14,luz],[13,'#8c4928'],[12,creme]]) o(17,28,a,a,c);
  for(let i=0;i<12;i++) {
    const t=i*Math.PI/6;
    const mark = d => [17+Math.round(d*Math.cos(t)),28+Math.round(d*Math.sin(t))];
    linha(g,tinta,...mark(11),...mark(i%3 ? 10:8));
  }
  linha(g,tinta,11,24,17,28,23,20);
  linha(g,'#ca3130',17,28,20,36);
  o(17,28,2,2,bronze); p(17,27,luz); brilho(g,6,17);
}

export function entardecer(g) {
  const {r,o,p} = g;
  r(3,3,46,31,'#373566');
  for(const [y,c] of [[9,'#755088'],[13,'#c05e80'],[17,'#ef8461'],[21,'#ffbc6c']]) r(3,y,46,34-y,c);
  o(36,20,6,6,luz); r(24,21,12,1,'#ffce7d'); r(39,19,7,1,'#ffd286');
  for(const [x,y] of [[7,10],[18,9],[26,7],[32,11],[46,6]]) p(x,y,creme);
  brilho(g,12,7); brilho(g,41,10);
  for (let x=3;x<49;x++) {
    const y=23+Math.round((x-24)**2/48);
    r(x,y,1,34-y,'#453955'); p(x,y,'#25233e');
  }
  // An empty chair facing the sunset.
  linha(g,'#282439',13,14,15,20,20,24);
  linha(g,'#282439',20,20,14,24);
  r(14,19,8,2,'#282439'); r(12,13,3,5,'#282439');
  linha(g,'#ffe576',14,15,19,14,23,15,27,13);
  r(32,23,1,5,'#395644'); r(33,25,2,1,'#88aa56'); o(32,22,2,1,'#bd2139'); r(31,21,2,1,'#ff706d');
  r(8,31,6,1,'#8f6480'); r(27,30,3,1,'#8f6480');
}

export function barco(g) {
  const {r,p,o} = g;
  const agua = '#397485';
  o(23,25,23,4,agua); o(22,25,18,3,'#74b3bf');
  for (const [x,y] of [[3,25],[27,28],[38,24],[6,27],[17,27]]) r(x,y,5,1,'#d1e7dd');
  for(let y=0;y<16;y++) {
    const w = Math.round(y*0.85);
    r(23-w,1+y,w+1,1,creme);
    if (w) r(24,1+y,w,1,'#b6bbc6');
  }
  for(let x=2;x<45;x++) {
    const y=8+Math.round((21-Math.abs(23-x))*0.42);
    const b=23-Math.max(0,Math.round((Math.abs(x-23)-11)*1.48));
    if (b>=y) r(x,y,1,b-y+1,x<23?'#fff9df':'#e8e3d3');
  }
  linha(g,'#b1abb1',9,22,23,17,36,22);
  r(11,23,25,1,'#9b9eae'); r(13,24,20,1,'#356077');
  for(const [x,y] of [[6,1],[12,6],[39,1],[32,3]]) { r(x,y,1,3,'#8ecbdd'); p(x,y+2,creme); }
}

export function dunas(g) {
  const {r,p,o} = g;
  r(3,3,50,31,'#bb573b'); r(3,9,50,25,'#e88147'); r(3,16,50,18,'#f7b358');
  o(41,12,7,7,'#ffe899'); o(31,7,2,2,'#ffde8d');
  for (let x=3;x<=52;x++) {
    const y=19+Math.round(3*Math.sin(x/7));
    r(x,y,1,34-y,'#bc5a2a');
    p(x,y,'#ffcf75');
  }
  // Ribbed body emerging from the sand.
  for(let i=0;i<17;i++) {
    const x=14+Math.round(0.048*i*i), y=29-i;
    r(x-8,y,17,1,i%3 ? '#743226':'#47232a');
    r(x+2,y,6,1,i%3 ? '#cb6b32':'#944325');
  }
  o(26,14,10,9,'#6f3325'); o(27,14,9,9,'#e99b4d'); o(27,14,8,8,'#361c27');
  for (let i=0;i<21;i++) {
    const a = 2*Math.PI*i/21;
    const point = d => [27+Math.round(d*Math.cos(a)),14+Math.round(d*Math.sin(a))];
    linha(g,i%2?ouro:creme,...point(8),...point(i%2?5:6));
  }
  for(let x=3;x<=52;x++) {
    const y=27+Math.round(3*Math.sin((x-10)/7));
    r(x,y,1,34-y,'#853427'); r(x,y,1,2,'#e37d31'); p(x,y,'#ffcb61');
  }
  for(const [x,y] of [[5,20],[9,17],[12,16],[28,25],[31,22],[34,24]]) r(x,y,2,1,'#ffde91');
}
