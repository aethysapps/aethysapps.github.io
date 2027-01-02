// Opens offline. Change V on every release.
const V = 'pn-0.15.0', A = ['./', 'index.html', 'estilo.css', 'app.js', 'dados.js', 'segredos.js', 'reliquias.js', 'conta.js', 'atualizacao.js', 'arte.js', 'sala.js', 'booktok.js', 'temas.js', 'temas2.js', 'sagas.js', 'objetos.js', 'ambientes.js', 'ilustracoes.js', 'tags.js', 'opinioes.js', 'sugestoes.js', 'catalogo.js', 'edicoes.js', 'variantes.js', 'capas-br.js', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png', 'privacidade.html', 'regras.html', 'fontes/jersey.woff2', 'fontes/atkinson.woff2', 'fontes/atkinson-b.woff2'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(A.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('pn-') && x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; if (new URL(e.request.url).searchParams.has('conferir-versao')) return; e.respondWith(caches.match(e.request, { ignoreSearch: true, cacheName: V }).then((r) => r || fetch(e.request))); });

self.addEventListener('message', e => {
  if (e.data === 'bookpaw-versao') e.ports[0]?.postMessage(V.slice(3));
});
