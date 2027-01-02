// Cada par vale pelo volume inicial e pelo conjunto indicado, mesmo fora de ordem.
// Fixar o tamanho evita que um futuro lançamento mude um prêmio já concedido.
const sagas = [
  ['Harry Potter', 7, 'pedra', 'castelo'],
  ['Percy Jackson', 5, 'raio', 'olimpo'],
  ['Jogos vorazes', 3, 'flecha', 'passaro'],
  ['O senhor dos anéis', 3, 'anel', 'arvore'],
  ['As crônicas de Nárnia', 7, 'lampiao', 'leao'],
  ['Crepúsculo', 4, 'maca', 'xadrez'],
  ['Os Bridgertons', 8, 'abelha', 'carruagem'],
  ['Trono de vidro', 7, 'adaga', 'chama'],
  ['Corte de espinhos e rosas', 5, 'rosa', 'picos'],
  ['Fundação', 3, 'planeta', 'galaxia'],
  ['Para todos os garotos', 3, 'carta', 'coracoes'],
  ['Os Karas', 6, 'lupa', 'chave'],
];
const colecoes = [
  ['Machado de Assis', 'pena', ['Memórias póstumas de Brás Cubas', 'Quincas Borba', 'Dom Casmurro']],
  ['Jane Austen', 'leque', ['Orgulho e preconceito', 'Razão e sensibilidade', 'Emma']],
  ['Clássicos do terror', 'morcego', ['Drácula', 'Frankenstein', 'O médico e o monstro']],
  ['O pequeno príncipe', 'asteroide', ['O pequeno príncipe']],
];

export function criarSegredos(cat, chave) {
  const series = new Map(), porTitulo = new Map(), indice = new Map(), regras = [];
  for (const b of cat) {
    if (b.serie) series.set(b.serie + '#' + b.n, b);
    if (!porTitulo.has(b.titulo)) porTitulo.set(b.titulo, b);
  }
  function incluir(grupo, id, livros) {
    if (livros.some(b => !b)) return; // uma edição futura do catálogo pode omitir um volume
    for (const b of livros) {
      const titulos = [b.titulo, b.original];
      if (b.serie === 'Harry Potter' && b.n === 1) titulos.push("Harry Potter and the Sorcerer's Stone");
      for (const t of titulos) if (t) indice.set(chave({ titulo: t, autor: b.autor }), b);
    }
    regras.push({ grupo, item: 'secreto-' + id, livros });
  }
  for (const [serie, n, um, todos] of sagas) {
    const livros = Array.from({ length: n }, (_, i) => series.get(serie + '#' + (i + 1)));
    incluir(serie, um, [livros[0]]);
    incluir(serie, todos, livros);
  }
  for (const [nome, id, titulos] of colecoes) incluir(nome, id, titulos.map(t => porTitulo.get(t)));

  function progresso(d) {
    const lidos = new Set();
    for (const b of d.livros) {
      if (b.estado !== 'lido' && !d.premios['livro:' + b.id]) continue; // finished here or marked as read
      const livro = indice.get(chave(b));
      if (livro) lidos.add(livro);
    }
    return regras.map(r => ({ ...r, feitos: r.livros.filter(b => lidos.has(b)), tem: d.itens.includes(r.item) }));
  }
  function liberar(d) {
    const ganhos = [];
    for (const r of progresso(d)) {
      if (r.tem || r.feitos.length !== r.livros.length) continue;
      d.itens.push(r.item);
      ganhos.push({ item: r.item, texto: r.grupo, moedas: 0 });
    }
    return ganhos;
  }
  return { regras, progresso, liberar };
}
