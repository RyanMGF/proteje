const CACHE_NAME = 'protege-plus-v2'; // Versão do cache, mude ao atualizar arquivos
const urlsToCache = [
    '/',
    '/index.html',
    '/denuncia.html',
    '/acompanhar.html',
    '/sucesso.html',
    '/educativo.html',
    '/artigo.html',
    '/mapa.html',
    '/sobre.html',
    '/style.css',
    '/app.js',
    '/articles.js',
    '/manifest.json',
    // Ícones para PWA e Splash Screen
    '/icon-192.png',
    '/icon-512.png'
];

// Evento de instalação: abre o cache e armazena os arquivos principais
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Service Worker: Cache aberto e arquivos sendo adicionados.');
                return cache.addAll(urlsToCache);
            })
    );
});

// Permite que o novo Service Worker assuma o controle imediatamente quando solicitado
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

// Evento de ativação: limpa caches antigos para evitar lixo e conflitos
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Service Worker: Limpando cache antigo:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Evento de fetch: implementa a estratégia "Stale-While-Revalidate"
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.open(CACHE_NAME).then(cache => {
            return cache.match(event.request).then(cachedResponse => {
                const fetchPromise = fetch(event.request).then(networkResponse => {
                    // Se a requisição for bem-sucedida, atualiza o cache
                    cache.put(event.request, networkResponse.clone());
                    return networkResponse;
                });

                // Retorna a resposta do cache imediatamente (se houver), ou aguarda a rede
                return cachedResponse || fetchPromise;
            });
        })
    );
});