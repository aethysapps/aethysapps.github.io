// Objetos de leitura. Não fazem parte do catálogo de compras.
export function reliquias({ J, moldura, tom }) {
  const itens = {};
  const novo = (id, nome, onde, f) => { itens['secreto-' + id] = { nome, onde, f, exclusivo: true }; };
  const ouro = '#f8bb54', luz = '#fff3bf', cobre = '#ac5834', noite = '#242139';
  novo('pedra', 'Pedra filosofal', 'chao', () => J(21, 23, ({ r, m, p }) => {
    r(2, 20, 17, 3, cobre); r(2, 20, 17, 1, ouro); r(5, 17, 11, 3, '#7b3443');
    r(4, 16, 13, 2, ouro); r(4, 16, 8, 1, luz); r(9, 19, 3, 3, ouro); p(10, 20, luz);
    m(4, 2, [
      '......aa.....', '....aabbc....', '...addbbbc...', '..adddbbbbc..',
      '..adbbbbbcc..', '.aabbbaabccc.', '.abbbaabbbcc.', 'aabbaaabbbbcc',
      'abbbaabbbbbcc', '.bbbabbbbccc.', '.cbbbbbccccc.', '..cbbbccccc..',
      '...ccccccc...', '....ccccc....',
    ], { a: '#ff947c', b: '#e52848', c: '#942044', d: '#fff5e0' });
    for (const [x, y] of [[3, 4], [17, 2], [18, 13]]) { r(x - 1, y, 3, 1, ouro); r(x, y - 1, 1, 3, luz); }
  }));
  novo('castelo', 'Castelo das sete torres', 'chao', () => J(41, 35, ({ r, p }) => {
    r(1, 31, 39, 4, cobre); r(1, 31, 39, 1, ouro); r(13, 32, 15, 2, ouro); r(18, 32, 5, 1, luz);
    for (const [x, y, l] of [[10, 7, 2], [21, 0, 3], [30, 5, 2], [4, 12, 2], [36, 14, 2], [14, 12, 3], [26, 15, 3]]) {
      const base = y + 2 * l + 3;
      r(x - l, base, l * 2 + 1, 31 - base, '#9685ab'); r(x + 1, base, l, 31 - base, '#514870');
      for (let i = 0; i <= l + 1; i++) { r(x - i, y + i * 2, i * 2 + 1, 2, '#2b2a50'); r(x - i, y + i * 2, 1, 2, '#5c7196'); }
      p(x, y, ouro);
      for (let j = base + 2; j < 30; j += 4) r(x - 1, j, 1, 2, luz);
    }
    r(4, 25, 33, 6, '#68547a'); r(4, 25, 33, 1, '#cdb1ad');
    for (let i = 5; i < 37; i += 3) { r(i, 24, 2, 1, '#cdb1ad'); r(i, 27, 1, 2, ouro); }
    r(17, 26, 7, 5, noite); r(18, 25, 5, 6, noite); r(19, 27, 3, 4, ouro);
  }));

  // Flâmulas para os primeiros volumes, quadros dourados para conjuntos.
  const cores = { a: ouro, b: luz, c: cobre, w: '#fbf6ef', k: noite, r: '#ef524b', s: '#a9284c', v: '#77c675', t: '#64d5dc', u: '#6684cf', l: '#ce9aef', p: '#ff92ae' };
  function emblema(id, nome, fundo, desenho, quadro = false) {
    const linhas = desenho.split('/'), w = Math.max(...linhas.map(x => x.length));
    novo(id, nome, 'parede', () => {
      const borda = tom(fundo, -0.42), x = quadro ? 13 : 10;
      function bordar({ m, r, p }) {
        const y = quadro ? 12 : 11;
        m(x - Math.floor(w / 2), y - Math.floor(linhas.length / 2), linhas, cores);
        if (quadro) {
          for (const i of [2, 24]) for (const j of [2, 22]) { p(i, j, luz); p(i, j + 1, cobre); }
          r(10, 21, 7, 1, ouro); p(13, 21, luz);
        } else {
          for (let i = 0; i < 8; i++) { p(3 + i, 19 + Math.floor(i / 2), ouro); p(17 - i, 19 + Math.floor(i / 2), ouro); }
        }
      }
      if (quadro) return moldura(27, 25, g => {
        g.r(2, 2, 23, 21, borda); g.r(3, 3, 21, 19, fundo); g.r(4, 4, 19, 16, tom(fundo, 0.06)); bordar(g);
      }, '#c98943');
      return J(21, 24, g => {
        g.r(0, 1, 21, 2, cobre); g.r(0, 1, 21, 1, ouro);
        for (const i of [0, 18]) { g.r(i, 0, 3, 3, ouro); g.p(i + 1, 0, luz); }
        g.r(3, 2, 15, 18, borda);
        for (let i = 0; i < 4; i++) g.r(3 + i * 2, 20 + i, 15 - i * 4, 1, borda);
        g.r(4, 3, 13, 16, fundo); g.r(6, 19, 9, 1, fundo); g.r(8, 20, 5, 1, fundo);
        for (const i of [4, 14]) g.r(i, 0, 3, 4, fundo);
        bordar(g);
      });
    });
    if (!quadro) itens['secreto-' + id].fixo = true;
  }
  const quadro = (...args) => emblema(...args, true);
  emblema('raio', 'Raio roubado', '#285683', '.....aaa./....aba../...aba.../..aba..../.abaaaaaa/aaaaaaba./....aba../...aba.../..aa...../.a.......');
  quadro('olimpo', 'Templo do Olimpo', '#347889', '.......b......./.....abbba...../...abbbbbba.../.aaaaaaaaaaaaa./bbbbbbbbbbbbbbb/.ac..ac..ac..ac/.bw..bw..bw..bw/.bw..bw..bw..bw/.bw..bw..bw..bw/.ac..ac..ac..ac/aaaaaaaaaaaaaaa/bbbbbbbbbbbbbbb');
  emblema('flecha', 'Flecha da arena', '#80333d', '.......aaaa/........bba/.......b.ba/......b...a/.....b...../....b....../.r.b......./.rb......../rrr......../r..r.......');
  quadro('passaro', 'Pássaro em chamas', '#542938', 'r.............r/ra...........ar/.ra.........ar./.raa...aa..aar./..rab.abkaaar../...abaaaba...../....raaba....../.....raa......./....aarar....../...ar..rar...../..r.....r......');
  emblema('anel', 'Anel da jornada', '#334c38', '...aaaaa.../.abbbaaaaa./.ba.....ac./ba.......ac/ba.......ac/aa.......ac/.aa.....ac./.aaaaaaaaa./...ccccc...');
  quadro('arvore', 'Árvore branca', '#24385a', '.......b......./..b....w....b../....w..w..w..../.w..w.ww..w..w./..ww.wwwww.ww../....w.www.w..../.....wwwww...../......www....../......www....../.....ww.ww...../...ww..w..ww.../.ww...www...ww.');
  emblema('lampiao', 'Lampião na neve', '#465a7e', '....b..../...aaa.../..aaaaa../.ccccccc./..abbba../..abbba../..abbba../..ccccc../....a..../....a..../...aaa...');
  quadro('leao', 'Leão do inverno', '#792d43', '..aaaa.aaaa../.aacaaaaacaa./.acbbbbbbbca./aacbkbbbkbcaa/acbbbbbbbbbbca/aaabbkkkbbaaa/.aabbbbbbbbaa./..aacbbbbcaa../...aacccaa.../.....aaa.....');
  emblema('maca', 'Maçã ao crepúsculo', '#313046', '.....c.vvv./.....cvv.../..rrrcrrr../.rwwrrrrrs./rwwrrrrrrrs/rwrrrrrrrrs/rrrrrrrrrrs/.rrrrrrrrs./.srrrrrrss./..sssrsss..');
  quadro('xadrez', 'Rainha de marfim', '#692f47', '......b....../.....bbb...../.w....w....w./.ww..www..ww./..wwwwwwwww../...bbbbbbb.../....wwwww..../.....www...../....wwwww..../...wwwwwww.../..bbbbbbbbb../.wwwwwwwwwww.');
  emblema('abelha', 'Abelha do duque', '#3c6174', '..ww...ww../.wttw.wttw./.wttw.wttw./..wwkkkww../...kaaak.../..kkkkkkk../..kaaaaak../...kkkkk.../....aaa..../.....k.....');
  quadro('carruagem', 'Carruagem do baile', '#425277', '.......a......./.....aaaaa...../...accccccca.../..abbbbabbbba../..abbbbabbbba../..aaaaaaaaaaa../...ccccccccc..a/.aa.aaaaaaa.aa./a..a.......a..a/a..a.......a..a/.aa.........aa.');
  emblema('adaga', 'Adaga de vidro', '#343966', '.....w...../....wwt..../....wwt..../....wwt..../....wwt..../....wwt..../.a..wwt..a./..aaaaaaa../.....c...../.....c...../....aaa....');
  quadro('chama', 'Fogo de Terrasen', '#213456', '.......t...../......tt...../.....ttt...../.....tttt..t./..t.ttwwt..t./..tttwwwtttt./.uttwwbwwttu./.utwwbbbwttu./..utwbbbttu../...uttwttu.../....uuuuu....');
  emblema('rosa', 'Rosa de espinhos', '#31494b', '..rrr.rrr../.rprrrrsrr./.rrssprrss./..rrssrrs../...srrss.../.....v..vv./..v..v.vv../.vvv.vv..../...vvv...../.....vv..../.....v.....');
  quadro('picos', 'Montanhas da noite', '#25294d', '.......b......./...b...a...b.../.......w......./......www....../...w.wwuww.w.../..wwwuuluuwww../.wwluullluuwwu./wuluulllluuuuuw/uuuluuuuuuuuuuu');
  emblema('planeta', 'Sol de Terminus', '#323758', '....aaa..../..aabbaa.../..abaaaac.t/.aaaaaactt./.aaaccttcc./.accttcccc./.cttccccc../tt..ccc....');
  quadro('galaxia', 'Espiral galáctica', '#312957', '....tttttt...../..tt......t..b./.tu...lll....../.u..ll...ll..../u..ll..bb.ll..u/u..ll.bb..ll..u/....ll...ll..u./......lll...ut./.b..t......tt../.....tttttt....');
  emblema('carta', 'Carta de Lara Jean', '#805273', 'wwwwwwwwwww/bwwwwwwwwwb/wbwwwwwwwbw/wwbrrwrrbww/wwwrrrrrwww/wwb.rrr.bww/wbwwwrwwwbw/bwwwwwwwwwb');
  quadro('coracoes', 'Dois corações', '#653756', '.pp..pp....../pwwppppp...../pwpppppp...../pppppppp...../.ppppprr..rr./..ppprwwrrrrr/...pprwrrrrrr/.....rrrrrrrr/......rrrrrr./.......rrrr../........rr...');
  emblema('lupa', 'Lente dos Karas', '#31584d', '..aaaa...../.awttta..../awttttta.../awttttta.../atttttta.../.atttta..../..aaaaac.../......acc../.......ccc./........cca');
  quadro('chave', 'Chave do esconderijo', '#264052', '..aaaa......./.ab..aa....../ab....a....../ab....aaaaaaa/aa....aaaaaaa/.aa..aa..a..a/..aaaa...a..a');
  quadro('pena', 'Pena de Brás Cubas', '#54364c', '..........www/........wwwbw/......wwwbbw./.....wwwbbw../....wwwbbww../...wwwbb..w../...wwbbww..../..wwbbww...../..wbb......../..bb........./.b...........');
  quadro('leque', 'Leque de Austen', '#27565a', '....apppppa..../..appbpppbppa../.apbppbpbppbpa./apppbpbpbpbpppa/.abppbpbpbppba./...abbpbpbba.../.....ababa...../.......a......./......aaa......');
  quadro('morcego', 'Asas da meia-noite', '#91516b', '......bbb....../....bbbbbbb..../...bbbbbbbbb.../kkkbbkbbbkbbkkk/.kkkkkkkkkkkkk./.kkkkrkkkrkkkk./..kkkkkkkkkkk../..k..kkkkk..k../......kkk....../.......k.......');
  quadro('asteroide', 'Asteroide com rosa', '#273965', '..b....rrr...../.......srs..a../.......v......./.....v.vv....../....uuutuuu..../..uutttttuua.../..uttuutttuu.../.uuuuuttttuuu../..uuuuutuuuu.../..tuuuuuuuuu.../....uuuuuu.....');
  // Novas flâmulas, miniaturas de mesa e paisagens em moldura.
  emblema('espinho', 'Ramo de espinhos', '#4b3352', '...rr.rr.../..rprrrsr../..rrpprrs../...srrrs.../....vvv..../..v..v..a../..av.v.va../....vvv..../.....v..a../....ava..../.....v.....');
  emblema('pluma', 'Pluma de Ketterdam', '#426372', '.......kkk/.....kkkuk/....kkkuuk/...kkkuuk./..kkkuukk./..kkuuk.../.kkuukk.../.kuuk...../.uu......./a.........');
  emblema('vestido', 'Vestido do baile', '#554375', '..t.....t../..ttt.ttt../..twwtttu../...ttttu.../....aaa..../...ttttu.../..twtuttu../..twtuttu../.twwtuttuu./twwwttuttuu/ttttuuuuuuu');
  emblema('vento', 'Ventos do acampamento', '#386788', '.....www.../....w...w../........w../.wwwwwww.../.........ww/wwwwwwwww.w/..........w/..wwwww..../.......w.../....w..w.../.....ww....');
  emblema('andorinha', 'Voo da liberdade', '#643447', 'w.........w/ww.......ww/.www...www./..www.wwww./...wwwwww../....wwww.../.....ww..../....www..../...ww.w..../..w...w....');
  emblema('metal', 'Frasco de metais', '#385568', '...aaaaa.../....ccc..../....w.t..../....w.t..../...w...t.../..w.....t../.w..a....t./w.....au..t/w.a.uaauuut/wuuuuuuuutt/.ttttttttt.');
  emblema('bussola', 'Bússola do norte', '#40416e', '.....a...../...aaaaa.../..a..r..a../.a..rrr..a./.a..rrr..a./a...bbb...a/.a..www..a./.a..www..a./..a..w..a../...aaaaa.../.....a.....');
  emblema('sois', 'Três sóis', '#412641', '.....b...../....bbb..../...bbbaa.../....aaa..../.....a...../..a.....r../.aab...rrr./aaaba.rrrss/.aaa...rss./..a.....s..');
  emblema('olho', 'Olho de ouro', '#205266', '.aaaaaaaaa./a.........a/...aaaaa.../..abkkkba../.abakkkaba./..abkkkba../...aaaaa.../....a..a.../...a...a.../..a....aa..');
  emblema('guarda-chuva', 'Guarda-chuva dos órfãos', '#374663', '.....a...../...rrrrr.../.rrrppprrr./rrsrppprrsr/rsrrrspprsr/....a....../....a....../....a....../....a..a.../.....aa....');
  emblema('deserto', 'Poente do pistoleiro', '#623754', '....aaa..../...abbba.../..abbbbba../..abbbbba../...aaaaa.../..cc....ccc/cc..ccc..../...cccccccc/ccccccccccc/kkkkkkkkkkk');
  emblema('sapato', 'Sapato de Nápoles', '#39616a', '.ss......../.rr......../.rrr......./.srpr....../.srrpr...../.s..rrrraa./.s...rrrrrs/.s....sssss');

  function miniatura(id, nome, desenho) {
    const linhas = desenho.split('/'), w = Math.max(...linhas.map(l => l.length));
    novo(id, nome, 'chao', () => J(34, 2 * linhas.length + 6, ({ r }) => {
      const y = linhas.length * 2;
      r(4, y, 26, 3, '#663346'); r(3, y, 28, 1, ouro);
      r(1, y + 3, 32, 3, cobre); r(1, y + 3, 32, 1, ouro);
      r(13, y + 2, 8, 3, ouro); r(14, y + 2, 5, 1, luz);
      linhas.forEach((linha, j) => [...linha].forEach((ch, i) => {
        if (cores[ch]) r(17 - w + i * 2, j * 2, 2, 2, cores[ch]);
      }));
    }));
  }
  miniatura('diadema', 'Diadema dos espinhos', '.......b......./..a...aba...a../a.aa..aaa..aa.a/aa.ba.ara.ab.aa/.a..aarpraa..a./.aa..arrra..aa./..aaaaaaaaaaa../..ccaccrccacc../..bbbbbaaaaaa../..aaaaaaaaaaa..');
  miniatura('corvos', 'Corvos do canal', '..kkk.....kkk../.kwkkk...kkkwk./kkkukk...kkukkk/..kkk.....kkk../.kukkk...kkkuk./kuukkkk.kkkkuuk/kukukkk.kkkukuk/kk.kuk...kuk.kk/k..kk.....kk..k/...a.a...a.a...');
  miniatura('palacio', 'Palácio de Illéa', '.......a......./......bbb....../.....bwwww...../..b..wwaww..b../.bwb.wwaww.bwb./.wwwbbbbbbbwww./.wuwawawawawuw./.wwwawawawawww./.wuwawuuuwawuw./.wwwawuuuwawww./bbbbbbbbbbbbbbb');
  miniatura('argo', 'Nau dos sete', '.......a......./.......arrr..../......wa......./.....wwab....../....wwwabb...../...wwwwabbb..../..wwwwwabbbb.../.c.....a.....aa/.accccccccccca./..abababababa../...ccccccccc.../ttttttttttttttt');
  miniatura('roda', 'Roda-gigante de Chicago', '.....aaaaa...../...aa..w..aa.../..a.w..w..w.a../.a...w.w.w...a./.a....www....a./.awwwwwawwwwwa./.a....u.u....a./.a...u.w.u...a./..a.u..w..u.a../...uaaaaaaau.../..u.........u../.uu.........uu.');
  miniatura('orbita', 'Três corpos em órbita', '........aaa..../.......abbba.../....tttaabaa.../..tt....aaatt../.t...........t./t....rrr......t/t...rppsr.....t/.t...rrr.....t./..tt......ttt../....tuuutt...../....uttuu....../.....uuu......./......aaa......');
  miniatura('piramides', 'Pirâmides do Nilo', '......b......../.....bba......./....bbbaa....../...bbbbaaa..b../..bbbbbaaaabaa./.bbbbbbaaabbaaa/bbbbbbbaabbbaaa/aaaaaaaaaaaaaaa/ttttttttttttttt');
  miniatura('farolete', 'Farol da gruta', '......a....../.....rrr...../....rrrrr..../..bbkbbbkbb../....kbbbk..../...kkkkkkk.../....wwwww..../....rrrss..../....wwuww..../...rrrrrss.../...wwwwwww.../...rrrkrrs.../..wwwkkkwww..');
  miniatura('torre', 'Torre do campo de rosas', '......a....../.....kuk...../....kkuuk..../...kkkuuuk.../....kkukk..../....kkakk..../....kkukk..../....kkukk..../....kkakk..../...kkkuukk.../.r.kkkuukk.r./rrrkkkakkkrrr/.vvkkkakkkvv./vvvvvvvvvvvvv');
  miniatura('estrela', 'Estrela de Macabéa', '......b....../.....bbb...../.....bba...../....bbbaa..../bbbbbbbaaaaaa/.bbbbbbaaaaa./..abbbbaaca../...aabaaac.../...aaaaaac.../..aaaccaaac../..aac...aac../.ac.......ac.');
  miniatura('violino', 'Violino da Baker Street', '.........cc../.........aa../........kc.../.......kc..../...ccckc..../..caakkcc..../..caakcc..../...ckcc...../..ckc.cc..../.cakcaaac.../caackaaac.../caabcaacc.../.ccccccc....');
  miniatura('submarino', 'Submarino de Verne', '.....aaa......./.....a........./....ccccc....../...aaaaaaa...a./.aabbbbbbaa.aa./aakktkktkkaaacc/.aaauuuuaaacaa./...ccccccc...a.');
  miniatura('relogio', 'Relógio do outro lado', '.....aaa...../....a...a..../.....aaa...../...aaaaaaa.../..abbbkbbba../.abbbbkbbbba./.abbbbkbbbba./.abbbbkkkbba./.abbbbbbbbba./..abbbbbbba../...aaaaaaa.../....ccccc....');

  function paisagem(id, nome, ceu, sol, terra, motivo) {
    novo(id, nome, 'parede', () => moldura(38, 28, g => {
      const { r, o } = g;
      r(2, 2, 34, 24, noite);
      for (let i = 0; i < 16; i++) r(3, 3 + i, 32, 1, tom(ceu, i * 0.018));
      o(27, 10, 4, 4, sol);
      for (let x = 3; x <= 34; x++) {
        const y = 17 - Math.round(Math.sin(x * 0.28) * 2);
        r(x, y, 1, 25 - y, tom(terra, 0.24));
      }
      r(3, 20, 32, 5, terra);
      motivo(g);
    }, '#bc8042'));
  }
  paisagem('brumas', 'Cidade nas brumas', '#952e3c', luz, noite, ({ r, p }) => {
    for (const [x, y] of [[4, 13], [9, 8], [14, 15], [19, 12], [25, 16], [31, 14]]) {
      r(x, y, 3, 21 - y, noite); r(x + 1, y - 3, 1, 4, noite); p(x + 1, y + 1, ouro);
    }
    for (const [x, y] of [[3, 17], [14, 19], [6, 21], [20, 23]]) r(x, y, 14, 1, '#ac8f9e');
  });
  paisagem('aurora', 'Aurora do norte', '#252351', luz, '#575692', ({ r, p }) => {
    for (let x = 3; x <= 34; x++) {
      const y = 7 + Math.round(2 * Math.sin(x / 3));
      r(x, y - 2, 1, 4, '#348498'); r(x, y + 2, 1, 1, '#8affca');
      if (x % 4 === 0) p(x, y - 3, luz);
    }
    for (let i = 0; i < 7; i++) r(14 - i, 13 + i, i * 2 + 1, 1, i < 3 ? '#edfaff' : '#493977');
    r(3, 21, 32, 2, '#a3b5ef');
  });
  paisagem('napoles', 'Baía de Nápoles', '#6781ac', '#ffdb95', '#2f7492', ({ r }) => {
    for (const [x, y, cor] of [[4, 12, ouro], [10, 9, '#ed9981'], [16, 15, '#efd8b4']]) {
      r(x, y, 6, 21 - y, cor); r(x - 1, y, 8, 1, cobre);
      for (let i = y + 2; i < 20; i += 3) { r(x + 1, i, 1, 2, noite); r(x + 4, i, 1, 2, noite); }
    }
    r(24, 21, 6, 1, ouro); r(26, 23, 3, 1, luz);
  });
  paisagem('ipe', 'Ipê em flor', '#619aab', luz, '#446745', ({ r, o, p }) => {
    r(14, 12, 3, 11, '#642e31'); r(12, 14, 8, 2, cobre);
    for (const [x, y] of [[9, 12], [14, 9], [20, 11], [15, 12]]) {
      o(x, y, 5, 3, '#dc8e31'); o(x, y - 1, 4, 2, '#ffda58'); r(x - 2, y - 2, 3, 1, luz);
    }
    for (let i = 0; i < 9; i++) p(8 + i * 2, 21 + i % 3, ouro);
  });
  paisagem('mandacaru', 'Flor do sertão', '#be5a47', luz, '#753941', ({ r }) => {
    for (const [x, y] of [[12, 8], [24, 15]]) {
      r(x, y, 3, 23 - y, '#245453'); r(x, y, 1, 22 - y, '#679b56');
      r(x - 4, y + 3, 2, 4, '#245453'); r(x - 4, y + 6, 6, 2, '#245453');
      r(x + 5, y + 2, 2, 4, '#245453'); r(x + 2, y + 5, 5, 2, '#245453'); r(x, y - 1, 3, 2, '#fff0ec');
    }
  });
  paisagem('charneca', 'Casa na charneca', '#565978', '#d8e2eb', '#594560', ({ r, p }) => {
    r(8, 13, 12, 8, noite); r(10, 9, 2, 5, noite);
    for (let i = 0; i < 6; i++) r(13 - i, 8 + i, 2 + i * 2, 1, noite);
    for (const x of [10, 16]) r(x, 15, 2, 2, ouro);
    for (let x = 4; x < 35; x += 2) p(x, 21 + x % 3, '#d09ae8');
  });
  paisagem('baleia', 'Cauda no horizonte', '#598dbd', '#ffede0', '#234466', ({ r, m }) => {
    m(7, 10, ['kkk.........kkk', '.kkkk.....kkkk.', '.kukkk...kkkuk.', '..kuukkkkkuuk..', '...kkkukukkk...', '.....kkkkk.....', '......kkk......', '......kkk......', '.....kkkkk.....'], cores);
    for (const [x, y] of [[5, 19], [12, 18], [17, 19], [23, 22], [9, 23]]) r(x, y, 6, 1, '#addfe3');
  });
  return itens;
}
