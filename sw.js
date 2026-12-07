// Epoch 오프라인용 서비스 워커
const CACHE = 'epoch-history-v41';
const CORE = ['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon.png',
  './sandoll-M.woff','./sandoll-B.woff','./sandoll-EB.woff',
  './img-b805.jpg','./img-b818.jpg','./img-b819.jpg','./img-b822.jpg','./img-b843.jpg','./img-b845.jpg','./img-b846.jpg','./img-c_casual.jpg','./img-c_graph.jpg','./img-c_maps.jpg','./img-g25_01.jpg','./img-g25_06.jpg','./img-m12.jpg','./img-map3.jpg','./img-maps4.jpg','./img-y07.jpg'];
// 파일 하나가 없어도 설치가 막히지 않게 하나씩 저장
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if(r.method !== 'GET') return;
  const u = new URL(r.url);
  if(u.origin !== location.origin) return; // Firebase 등 외부 요청은 그대로
  if(r.mode === 'navigate'){ // 페이지는 새 버전 먼저, 안 되면 저장본
    e.respondWith(fetch(r.url, {cache:'no-cache', credentials:'same-origin'}).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if(res.ok){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })));
});
