// غيّر رقم النسخة عند كل نشر ليتجدد الكاش عند المستخدمين
const VERSION = 'rafiq-v1.0.0';
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest',
  'css/tailwind.css', 'css/fonts.css', 'css/style.css',
  'js/state.js', 'js/ui.js', 'js/home.js', 'js/classes.js', 'js/stats.js', 'js/teacher.js', 'js/data.js',
  'js/vendor/lucide.min.js', 'js/vendor/xlsx.full.min.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
  ...['arabic', 'latin'].flatMap(s => [400, 600, 700, 800].map(w => `fonts/cairo-${s}-${w}-normal.woff2`))
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const heavy = /\/(vendor|fonts|icons)\//.test(url.pathname);
  if (heavy) { // ملفات ثقيلة وثابتة: الكاش أولاً
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => store(req, res))));
    return;
  }
  // ملفات التطبيق: الشبكة أولاً (تحديث فوري عند الاتصال) ثم الكاش دون إنترنت
  e.respondWith(fetch(req).then(res => store(req, res)).catch(() =>
    caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
function store(req, res) {
  if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
  return res;
}
