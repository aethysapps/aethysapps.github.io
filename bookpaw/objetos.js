// Pixel art for the literary collections. Room coordinates, before the outline.
const ouro = '#e8b651', luz = '#fff0ba', papel = '#fff2d9', tinta = '#332539', vinho = '#923246', rubi = '#d93d4c', pinho = '#275951', mar = '#277f95';
function estrela({ r, p }, x, y, cor = luz) {
  r(x - 2, y, 5, 1, cor); r(x, y - 2, 1, 5, cor); p(x, y, papel);
}
function lua({ o }, x, y, fundo, cor = luz) {
  o(x, y, 5, 5, cor); o(x + 2, y - 2, 4, 4, fundo);
}
function pinheiro({ r }, x, y, n, cor) {
  for (let j = 0; j < n; j++) {
    const d = Math.floor(j / 3) + (j % 5 > 2 ? 1 : 0);
    r(x - d, y - n + j, 2 * d + 1, 1, cor);
  }
  r(x - 1, y, 3, 2, cor);
}
function montanhas({ r }, x, y, h, cor, sombra) {
  for (let j = 0; j < h; j++) {
    r(x - j, y + j, j + 1, 1, j < 3 ? papel : cor);
    r(x + 1, y + j, j, 1, j < 2 ? luz : sombra);
  }
}
export function itensSagas({ J, moldura, tom }) {
  const itens = {}, parede = { onde: 'parede' }, solto = { solto: true };
  const por = (id, nome, preco, w, h, desenho, props = solto) => {
    itens[id] = { nome, preco, ...props, f: () => J(w, h, desenho) };
  };
  // Two views of the city, with the river reflecting its lights.
  function cidade(id, nome, moderna) {
    const ceu = moderna ? '#432553' : '#22264b', brilho = moderna ? '#ff91c0' : '#f9d47a';
    itens[id] = { nome, preco: 150, ...parede, f: () => moldura(54, 38, g => {
      const { r, p } = g;
      r(2, 2, 50, 34, ceu);
      for (let x = 4; x < 51; x += 4) p(x, 4 + x * 7 % 11, '#b1c9f9');
      if (moderna) lua(g, 38, 11, ceu, '#ffbfd8');
      else {
        for (const x of [20, 27, 34]) estrela(g, x, x === 27 ? 6 : 9);
        for (const x of [14, 27, 40]) montanhas(g, x, x === 27 ? 11 : 15, 12, '#797fa9', '#464b7c');
      }
      for (let x = 3, i = 0; x < 50; x += 4, i++) {
        const y = moderna ? [18,13,17,8,20,14,17,22,20,21,18,13][i] : 20 + i * 7 % 5;
        r(x, y, 4, 28 - y, i % 2 ? '#402f52' : '#161c3a');
        if (moderna) r(x, y, 3, 1, i % 2 ? brilho : '#88dce4');
        else r(x + 1, y - 2, 2, 2, '#553e61');
        for (let j = y + 2; j < 27; j += 3) p(x + 1, j, (j + i) % 3 ? brilho : '#99dcff');
      }
      r(2, 28, 50, 8, moderna ? '#603462' : '#384c82');
      for (let i = 0; i < 30; i++) r(3 + i * 17 % 46, 28 + i % 7, i % 3 + 1, 1, i % 2 ? brilho : '#928ccb');
    }, moderna ? '#895776' : '#ce944d') };
  }
  cidade('cidade-estrelas', 'Cidade das estrelas', false);
  cidade('cidade-lua', 'Cidade sob a lua', true);
  por('anel-noite', 'Anel da corte noturna', 110, 23, 22, g => {
    g.o(11, 13, 9, 8, ouro); g.apaga(5, 10, 13, 8); g.r(7, 19, 8, 1, luz);
    g.o(11, 6, 7, 6, ouro); g.o(11, 6, 6, 5, '#332b68'); g.o(11, 5, 4, 3, '#6554ae'); estrela(g, 9, 4);
    for (const x of [1, 18]) g.r(x, 9, 4, 2, luz);
  });
  por('tintas-corte', 'Paleta da pintora', 90, 29, 25, g => {
    g.o(13, 16, 13, 8, '#bd774c'); g.o(13, 14, 13, 8, '#edbb75'); g.apaga(5, 15, 4, 3);
    for (const [x, y, c] of [[4,12,rubi],[9,9,luz],[15,9,pinho],[21,12,mar],[22,17,'#704581']]) g.o(x, y, 2, 1, c);
    for (let i = 0; i < 16; i++) g.r(10 + i, 20 - i, 2, 2, i > 11 ? ouro : tinta);
    g.o(25, 4, 2, 3, '#417ab0'); g.r(27, 0, 2, 3, '#8ed6d9');
  });
  por('palacio-vidro', 'Palácio de vidro', 190, 48, 43, g => {
    for (const [x, y] of [[9,10],[30,7],[1,19],[38,19],[14,16],[26,16],[19,0]]) {
      g.r(x, y + 10, 9, 31 - y, '#a4d9dc'); g.r(x + 5, y + 10, 4, 31 - y, '#5094a3');
      for (let j = 0; j < 10; j++) g.r(x + 4 - (j >> 1), y + j, 2 * (j >> 1) + 1, 1, j < 3 ? ouro : '#256777');
      g.r(x, y + 10, 9, 2, luz); g.r(x + 1, y + 13, 1, 26 - y, papel);
      for (let j = y + 14; j < 38; j += 6) g.r(x + 4, j, 2, 4, '#275066');
    }
    g.o(23, 34, 4, 4, ouro); g.r(19, 34, 9, 7, ouro); g.r(21, 34, 5, 7, pinho);
    g.r(0, 41, 48, 2, '#39747c'); estrela(g, 14, 24); estrela(g, 34, 15);
  });
  por('espada-chama', 'Espada de fogo', 140, 26, 44, g => {
    g.r(11, 29, 4, 13, vinho); g.r(10, 40, 6, 4, ouro);
    for (let y = 0; y < 31; y++) {
      const d = Math.min(4, y >> 1);
      g.r(13 - d, y, d + 1, 1, papel); g.r(14, y, d, 1, '#96b5c6');
      if (y > 7) for (const f of [-1, 1]) g.r(12 + f * (6 + (y >> 2) % 3), y, 2, 1, y % 7 < 3 ? ouro : '#ef6336');
    }
    g.r(1, 30, 24, 3, ouro); g.r(0, 27, 3, 4, ouro); g.r(23, 27, 3, 4, ouro); g.o(13, 32, 3, 3, '#dd5625'); estrela(g, 13, 32);
  }, parede);
  por('flor-reino', 'Flores de Terrasen', 90, 25, 29, g => {
    for (const [x, y] of [[4,10],[20,9],[12,4]]) {
      for (let i = 0; i < 12; i++) g.r(Math.round(x + (12 - x) * i / 11), y + i, 2, 7, pinho);
      for (const [a,b] of [[-2,0],[2,0],[0,-2],[0,2]]) g.o(x + a, y + b, 2, 2, papel);
      g.o(x, y, 1, 1, ouro);
    }
    g.o(12, 22, 7, 6, '#3b9392'); g.r(7, 15, 11, 3, ouro); g.r(8, 20, 2, 5, '#aadbd1'); g.r(7, 27, 11, 2, pinho);
  });
  por('luz-crescente', 'Neon de lua crescente', 150, 32, 32, g => {
    for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) {
      const a = Math.hypot(x, y), b = Math.hypot(x - 6, y + 5);
      if (a < 15 && b > 12) g.p(x + 15, y + 16, a > 13 || b < 14 ? '#ff95ca' : '#ffe5ee');
    }
    estrela(g, 22, 10, '#88defb'); estrela(g, 28, 16, '#88defb');
  }, { ...parede, luz: 16 });
  por('disco-estrela', 'Disco da cidade', 100, 31, 31, g => {
    for (const d of [15,13,12,10,9,6]) g.o(15, 15, d, d, d === 6 ? '#ac487e' : d % 2 ? tinta : '#494260');
    estrela(g, 15, 15); g.r(6, 7, 4, 2, '#bea8d4'); g.r(21, 21, 4, 2, '#9484ae');
  }, parede);

  // Camp keepsakes
  por('pinheiro-colina', 'Pinheiro do acampamento', 160, 38, 51, g => {
    g.r(17, 29, 5, 20, '#75422e'); pinheiro(g, 19, 43, 43, pinho); pinheiro(g, 19, 35, 33, '#337861');
    pinheiro(g, 19, 22, 20, '#51905c');
    for (const [x,y] of [[15,17],[23,23],[13,31],[26,37]]) g.o(x, y, 2, 2, '#bb7540');
    g.r(10, 44, 18, 6, vinho); g.r(9, 43, 20, 2, ouro); g.r(11, 49, 16, 2, '#662c32');
    g.o(18, 37, 4, 5, ouro); g.r(16, 41, 2, 3, ouro); g.r(20, 41, 2, 3, ouro); estrela(g, 17, 36);
  }, {});
  por('colar-contas', 'Colar de contas do acampamento', 90, 31, 28, g => {
    for (let x = 0; x < 31; x++) g.r(x, Math.round(21 - 21 * ((x - 15) / 15) ** 2), 1, 3, '#824737');
    for (const [x,y,c] of [[5,13,mar],[9,19,rubi],[21,19,pinho],[25,13,ouro],[15,23,'#ed843a']]) {
      g.o(x,y,3,3,c); g.p(x - 1,y - 1,luz);
    }
    g.r(14,21,2,5,tinta); g.r(13,22,5,1,tinta);
  }, parede);
  por('doces-azuis', 'Biscoitos azuis', 70, 30, 16, g => {
    g.o(14, 11, 14, 4, mar); g.o(14, 9, 14, 4, papel);
    for (const [x,y] of [[8,8],[20,9],[15,5],[14,3]]) {
      g.o(x, y + 2, 6, 3, '#34519e'); g.o(x, y, 6, 3, '#579ce6');
      for (const a of [-3,0,3]) g.p(x + a, y + (a ? -1 : 1), tinta);
    }
  });
  por('escudo-ondas', 'Escudo das marés', 130, 33, 33, g => {
    for (const d of [16,14,12,11]) g.o(16,16,d,d, d === 11 ? mar : d === 14 ? '#a8642b' : ouro);
    g.r(15, 8, 3, 17, luz); g.r(10, 15, 13, 2, luz);
    for (const x of [10,21]) g.r(x, 10, 2, 7, luz);
    for (const x of [6,26]) estrela(g, x, 22, papel);
  }, parede);
  // The villain's office
  por('mesa-vilao', 'Mesa da assistente', 210, 60, 39, g => {
    for (const x of [3,42]) {
      g.r(x, 16, 15, 23, tinta);
      for (const y of [20,28]) { g.r(x + 1,y,13,7,'#87425a'); g.r(x + 6,y + 2,4,2,ouro); }
    }
    g.r(1, 14, 58, 6, '#5e304c'); g.r(0, 13, 60, 3, '#b66867'); g.r(2, 16, 56, 1, ouro);
    for (let y = 7; y < 13; y++) g.r(6 + y % 3, y, 14, 1, y % 2 ? papel : '#c19c85');
    g.r(25, 11, 11, 3, ouro); g.o(47, 10, 4, 3, tinta);
    for (let i = 0; i < 10; i++) g.r(47 + i, 9 - i, 2, 1, luz);
    g.o(54, 3, 4, 2, '#d59aba');
  }, {});
  por('caneca-vilao', 'Caneca de café do vilão', 80, 24, 20, g => {
    g.o(18, 10, 5, 5, ouro); g.apaga(18, 7, 4, 7); g.r(0, 3, 18, 15, '#542e52');
    g.o(9, 3, 9, 3, ouro); g.o(9, 3, 7, 2, '#502d28'); g.r(2,18,14,2,tinta);
    g.m(5, 9, ['a..a..a','aa.a.aa','.aaaaa.','.aaaaa.'], { a: ouro });
  });
  por('aviso-vilao', 'Mural de missões', 110, 42, 30, g => {
    g.r(0,0,42,30,'#66344b'); g.r(2,2,38,26,'#b8724c');
    for (const [x,y,c] of [[4,4,papel],[25,11,'#edafc6'],[15,8,'#f5ce81']]) {
      g.r(x,y,12,14,c); g.o(x + 6,y,1,1,rubi);
      for (const i of [3,6,9]) g.r(x + 2,y + i,i === 9 ? 5 : 8,1,'#87575d');
    }
  }, parede);
  por('selo-vilao', 'Contrato lacrado', 90, 31, 22, g => {
    g.r(0,0,31,22,'#ecd1a3');
    for (let x = 0; x < 31; x++) g.r(x,0,1,2 + Math.floor(Math.min(x,30 - x) * .7),papel);
    g.o(15,12,6,5,vinho); g.o(15,11,5,4,rubi); estrela(g,15,11,ouro);
  });
  // Rainy forest
  por('piano-cauda', 'Piano de cauda', 230, 62, 50, g => {
    for (const x of [4, 42, 55]) { g.r(x, 28, 4, 20, tinta); g.r(x, 47, 5, 3, ouro); }
    g.r(2, 19, 58, 13, tinta); g.r(44, 4, 2, 16, ouro);
    for (let i = 0; i < 19; i++) g.r(2 + i * 3, 18 - i, 6, 3, '#413344');
    g.r(1,20,59,2,'#654657'); g.r(0,25,49,9,tinta); g.r(2,26,45,6,papel);
    for (let i = 0; i < 15; i++) { g.r(4 + i * 3,26,1,6,'#b9a99d'); if (![2,6].includes(i % 7)) g.r(4 + i * 3,26,2,4,tinta); }
    g.r(2,33,45,1,ouro); g.r(14,15,21,10,tinta);
    for (const x of [15,25]) { g.r(x,15,9,9,papel); g.r(x + 2,18,5,1,tinta); g.r(x + 2,21,4,1,tinta); }
  }, {});
  itens['quadro-floresta'] = { nome: 'Chuva em Forks', preco: 120, ...parede, f: () => moldura(38, 42, g => {
    g.r(2,2,34,38,'#9bb7bb'); g.o(24,10,5,5,papel);
    for (const x of [10,18,27]) pinheiro(g, x, 28, 21 - x % 8, '#61838a');
    g.r(2,29,34,11,'#445e63');
    for (const x of [8,16,28]) pinheiro(g, x, 37, x === 16 ? 17 : 23, '#25484c');
    for (let i = 0; i < 26; i++) g.r(3 + i * 13 % 32, 3 + i * 7 % 34, 1, 2, '#c8dbd8');
  }, '#54343a') };
  por('maca-rubi', 'Maçã de cristal', 90, 22, 22, g => {
    g.r(10,0,2,10,tinta); g.o(15,3,4,2,pinho);
    for (const x of [7,14]) { g.o(x,13,7,8,vinho); g.o(x,12,7,7,rubi); }
    g.o(7,10,4,3,'#fd7360'); estrela(g,6,9,papel);
  });
  por('picape', 'Miniatura de picape vermelha', 120, 43, 24, g => {
    g.r(9,0,17,15,vinho); g.r(11,2,11,9,'#8cbbc1'); g.r(15,2,2,10,vinho);
    g.r(0,10,43,10,vinho); g.r(2,11,39,4,rubi); g.r(0,17,43,2,'#ada4a0');
    g.r(0,12,4,3,luz); g.r(18,11,5,1,luz);
    for (const x of [8,34]) { g.o(x,19,4,4,tinta); g.o(x,19,2,2,'#c6b8a9'); }
  });
  // Woven borders and a different central motif for each rug.
  for (const [id, nome, cor, fio, desenho] of [
    ['picos','Tapete dos três picos','#34376a',luz,['...a...a...a...','.......a.......','..a...aaa...a..','.aaa.aaaaa.aaa.','aaaaaaaaaaaaaaa']],
    ['fogo','Tapete da chama','#236461',ouro,['.......a.......','.....a.aa......','.....aaaa.a....','....aaa.aaa....','.....aa.aa.....']],
    ['lua','Tapete lunar','#63336b','#ffb1cf',['......aaaa.....','.....aa........','....aaa...a....','.....aaa.......','......aaaaa....']],
    ['mare','Tapete das ondas',mar,luz,['....aaa.....aaa','...aa..a...aa..','..aaa.....aaa..','aaaaaa..aaaaaa.','..aaaaaaa.aaaaa']],
    ['selo','Tapete da coroa',vinho,ouro,['..a....a....a..','..aa..aaa..aa..','...aaaaaaaaa...','....aaaaaaa....','....aaaaaaa....']],
    ['clareira','Tapete da clareira',pinho,'#ecd0b2',['.......a.......','...a..aaa..a...','..aaa..a..aaa..','.aaaaa.aaaaaaa.','...a...a...a...']],
  ]) por('tapete-' + id, nome, 100, 74, 28, g => {
    g.o(36,13,36,13,cor); g.o(36,13,32,11,fio); g.o(36,13,30,10,cor);
    g.o(36,13,21,8,tom(cor,-0.2)); for (const x of [10,62]) estrela(g,x,13,fio);
    desenho.forEach((l,y) => [...l].forEach((c,x) => { if (c === 'a') g.r(21 + x * 2,9 + y * 2,2,2,fio); }));
  }, { onde: 'tapete' });
  return itens;
}
