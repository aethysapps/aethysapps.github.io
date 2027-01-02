// A mesma arte pode ter ISBNs diferentes, inclusive entre formatos e idiomas.
// Agrupamentos conferidos visualmente para recortes ou exposições diferentes.
const familias = [
  [9786555325379, 15168707, 10374295], [9788532531704, 15091495, 15277213, 12878079],
  [9788532530271, 15216514, 7356030], [9786555327557, 15155851, 13649142, 15159585],
  [9788532511010, 15145254, 14444414, 15154719, 15154733, 8267749],
  [9788532530554, 12631320], [8121043, 15159586], [9788532511669, 15145255, 10716001, 12025394],
  [9786555323405, 14126209], [9788532531780, 12630797], [9788532531025, 15259192],
  [9788532512062, 14546250], [14337566, 15159588], [14546251, 10580435, 8125817],
  [9786555325348, 15227222], [9788532531544, 13199039, 15259191], [11416466, 6283456],
  [9788532512529, 15158651, 15160627, 12020987], [9788532531803, 15259473],
  [12025764, 8233586], [12025676, 15156403], [14648524, 8233610],
  [15266931, 15158663], [9788532516220, 15145460, 13569581, 10521213],
  [9788532519474, 15156798, 15160618, 7784616], [15156690, 15159601], [15266932, 15169535],
  [8762056, 15156136, 8129808], [9781408894743, 8184308], [8183664, 15159603],
  [8183653, 13198886, 15158660, 8183042], [9788532527905, 15156411],
  [9788532522610, 15158687, 15156384, 15156771, 7819092, 13264857, 13264803, 9326672],
  ...[9781781103234,9781781103241,9781781103258,9781781103265,9781781103272,9781781103289,9781781107485]
    .map((id, j) => [id, [9786555324013,9786555324020,9786555324037,9786555324044,9786555324051,9786555324068,9786555324075][j],
      [9781781103685,9781781103692,9781781103708,9781781103715,9781781104040,9781781104057,9781781104064][j]])
];
const familia = new Map(familias.flatMap(g => g.map(id => [id, g[0]])));
export const arteDaCapa = id => familia.get(id) || id;

// Comparar pixels depois de decodificar, inclusive nas capas carregadas sob demanda.
// Amostras em blocos de 4x4 mantêm as cores das casas e ignoram ruído de compressão.
export function amostra(pixels) {
  const cores = new Uint8Array(8 * 12 * 3);
  let n = 0;
  for (let y = 0; y < 48; y += 4) for (let x = 0; x < 32; x += 4) {
    for (let canal = 0; canal < 3; canal++) {
      let soma = 0;
      for (let j = y; j < y + 4; j++) for (let i = x; i < x + 4; i++) soma += pixels[(j * 32 + i) * 4 + canal];
      cores[n++] = Math.round(soma / 16);
    }
  }
  return cores;
}
export function mesmaImagem(a, b) {
  let erro = 0, grandes = 0;
  for (let i = 0; i < a.length; i++) {
    const d = Math.abs(a[i] - b[i]);
    erro += d;
    if (d > 40) grandes++;
    if (erro > a.length * 8 || grandes > 6) return false;
  }
  return true;
}

const imagens = new WeakMap();
export function agruparCapa(canvas, comparar = false) {
  const linha = canvas.closest('.versao-capa');
  if (!linha || !linha.isConnected) return;
  if (comparar) imagens.set(linha, amostra(canvas.getContext('2d').getImageData(0,0,32,48).data));
  const iguais = Array.from(linha.parentElement.children).filter(o => o === linha ||
    o.dataset.arte === linha.dataset.arte ||
    (imagens.has(linha) && imagens.has(o) && mesmaImagem(imagens.get(linha), imagens.get(o))));
  if (iguais.length < 2) return;
  const principal = iguais.find(o => o.firstElementChild.hasAttribute('aria-current')) || iguais[0];
  let outras = principal.querySelector('details');
  if (!outras) {
    outras = document.createElement('details');
    outras.append(document.createElement('summary'));
    principal.append(outras);
  }
  const fichas = new Set([...principal.querySelectorAll('button')].map(b => b.dataset.ficha));
  for (const outra of iguais) {
    if (outra === principal) continue;
    for (const b of outra.querySelectorAll('button')) {
      if (fichas.has(b.dataset.ficha)) continue;
      fichas.add(b.dataset.ficha);
      b.querySelector('canvas')?.remove();
      outras.append(b);
    }
    outra.remove();
  }
  const n = outras.childElementCount - 1;
  if (!n) outras.remove();
  else outras.firstElementChild.textContent = n === 1 ? 'Mais uma edição com esta capa' : `Mais ${n} edições com esta capa`;
}
