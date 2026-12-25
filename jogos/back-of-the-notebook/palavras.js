// Palavras dos passatempos. CACA sem acento nem espaço (cabem na grade); SECRETA pode ter acento e espaço.
(function (raiz) {
  const v = (s) => s.split(' ');
  const P = {
    pt: {
      caca: {
        escola: ['Na mochila', v('CADERNO BORRACHA CANETA LIVRO COLA TESOURA ESTOJO MAPA PAPEL FOLHA LUPA AGENDA')],
        bicho: ['No quintal', v('CACHORRO GATO GALINHA PORCO CAVALO VACA PATO COELHO OVELHA CABRA BURRO GANSO')],
        praia: ['Na praia', v('AREIA ONDA CONCHA BARCO SURFE PRANCHA GAIVOTA BALDE REDE VENTO CANGA CASTELO ANZOL')],
        cozinha: ['Na cozinha', v('PANELA COLHER GARFO PRATO FACA FORNO COPO TIGELA RALADOR PENEIRA CONCHA TAMPA AVENTAL')],
        ceu: ['No céu', v('ESTRELA LUA COMETA FOGUETE PLANETA NUVEM ECLIPSE METEORO SATURNO ASTRO CHUVA')],
        musica: ['Na banda', v('VIOLA PIANO FLAUTA TAMBOR BAIXO PANDEIRO TROMPETE HARPA VIOLINO SURDO GAITA SANFONA BATERIA')],
        mato: ['No mato', v('ARARA RAPOSA TUCANO CAPIVARA QUATI LONTRA MACACO TATU SAPO JIBOIA CORUJA ANTA PACA')],
      },
      secreta: {
        bicho: ['Bicho', ['girafa', 'pinguim', 'tartaruga', 'formiga', 'jacaré', 'morcego', 'golfinho', 'esquilo', 'camelo', 'lagartixa', 'pavão', 'tamanduá']],
        fruta: ['De comer', ['brigadeiro', 'pipoca', 'melancia', 'pastel', 'macarrão', 'abacaxi', 'tapioca', 'sorvete', 'feijoada', 'goiabada', 'panqueca', 'coxinha']],
        casa: ['Tem em casa', ['almofada', 'geladeira', 'vassoura', 'espelho', 'torneira', 'cortina', 'travesseiro', 'chuveiro', 'liquidificador', 'tapete', 'gaveta', 'cabide']],
        lugar: ['Lugar', ['biblioteca', 'aeroporto', 'padaria', 'circo', 'farmácia', 'estádio', 'museu', 'rodoviária', 'fazenda', 'cinema', 'hospital', 'açougue']],
        oficio: ['Trabalho', ['bombeiro', 'dentista', 'carteiro', 'costureira', 'astronauta', 'jardineiro', 'mecânico', 'maestro', 'pescador', 'veterinária', 'padeiro', 'eletricista']],
        curta: ['Curta e difícil', ['giz', 'fuga', 'jipe', 'zebu', 'xale', 'vulto', 'bingo', 'nuvem', 'quibe', 'flauta', 'juba', 'bolha']],
        dito: ['Dito popular', ['pagar o pato', 'chutar o balde', 'dar com a língua', 'viajar na maionese', 'quebrar o galho', 'encher linguiça', 'engolir sapo', 'pisar na bola', 'soltar a franga', 'cair a ficha']],
      },
    },
    en: {
      caca: {
        escola: ['In the backpack', v('NOTEBOOK ERASER PENCIL RULER GLUE SCISSORS PAPER CRAYON MARKER BOOK FOLDER STAPLER')],
        bicho: ['In the yard', v('HORSE CHICKEN GOAT SHEEP DUCK RABBIT TURKEY DONKEY PONY GOOSE KITTEN PUPPY')],
        praia: ['At the beach', v('SAND WAVE SHELL BOAT SURF TOWEL SEAGULL BUCKET CASTLE CRAB SHOVEL SUNSET ANCHOR')],
        cozinha: ['In the kitchen', v('SPOON FORK KNIFE PLATE OVEN KETTLE BOWL APRON GRATER WHISK TOASTER LADLE FRIDGE')],
        ceu: ['In the sky', v('STAR MOON COMET ROCKET PLANET CLOUD ECLIPSE METEOR SATURN GALAXY RAINBOW')],
        musica: ['In the band', v('VIOLIN PIANO FLUTE DRUM GUITAR TRUMPET HARP CELLO BANJO TUBA CYMBAL OBOE BASSOON')],
        mato: ['In the wild', v('PARROT JAGUAR TOUCAN OTTER MONKEY TAPIR HERON SNAKE BADGER FALCON BEAVER MOOSE')],
      },
      secreta: {
        bicho: ['Animal', ['giraffe', 'penguin', 'turtle', 'squirrel', 'dolphin', 'hedgehog', 'camel', 'octopus', 'peacock', 'lobster', 'raccoon', 'crocodile']],
        fruta: ['To eat', ['popcorn', 'pancake', 'watermelon', 'spaghetti', 'pineapple', 'burrito', 'ice cream', 'sandwich', 'cinnamon', 'blueberry', 'dumpling', 'cheesecake']],
        casa: ['Around the house', ['pillow', 'curtain', 'doorbell', 'bathtub', 'blanket', 'mirror', 'bookshelf', 'lampshade', 'vacuum', 'drawer', 'chimney', 'staircase']],
        lugar: ['Place', ['library', 'airport', 'bakery', 'museum', 'pharmacy', 'stadium', 'lighthouse', 'aquarium', 'farm', 'cinema', 'hospital', 'playground']],
        oficio: ['Job', ['firefighter', 'dentist', 'plumber', 'astronaut', 'gardener', 'mechanic', 'conductor', 'fisherman', 'librarian', 'carpenter', 'electrician', 'baker']],
        curta: ['Short and tricky', ['jinx', 'fuzz', 'gawk', 'zinc', 'quiz', 'oxen', 'myth', 'lynx', 'vex', 'hymn', 'jazz', 'whiz']],
        dito: ['Saying', ['piece of cake', 'spill the beans', 'break a leg', 'cold feet', 'under the weather', 'on the fence', 'hit the road', 'call it a day', 'long story short', 'in hot water']],
      },
    },
  };
  if (typeof module !== 'undefined') module.exports = P; else raiz.PALAVRAS = P;
})(typeof window === 'undefined' ? globalThis : window);
