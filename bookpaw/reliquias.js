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
  return itens;
}
