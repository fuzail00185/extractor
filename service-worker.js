const CACHE_NAME = 'student-importer-v2';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/output.css',
  './js/app.js',
  './js/config/constants.js',
  './js/config/classes.js',
  './js/config/seed.js',
  './js/db/database.js',
  './js/db/students.db.js',
  './js/db/settings.db.js',
  './js/db/imports.db.js',
  './js/pdf/pdf-reader.js',
  './js/pdf/text-extractor.js',
  './js/pdf/ocr-engine.js',
  './js/pdf/class-detector.js',
  './js/pdf/student-detector.js',
  './js/pdf/import-pipeline.js',
  './js/students/student-service.js',
  './js/students/name-parser.js',
  './js/students/gender-detector.js',
  './js/students/seed-generator.js',
  './js/students/validator.js',
  './js/csv/csv-exporter.js',
  './js/printing/print-service.js',
  './js/printing/print-template.js',
  './js/ui/router.js',
  './js/ui/state.js',
  './js/ui/components.js',
  './js/ui/modal.js',
  './js/ui/toast.js',
  './js/ui/table.js',
  './js/ui/loading.js',
  './js/ui/views.js',
  './js/ui/student-form.js',
  './js/utils/csv.js',
  './js/utils/text.js',
  './js/utils/validation.js',
  './js/utils/file.js',
  './js/vendor/pdfjs/pdf.min.mjs',
  './js/vendor/pdfjs/pdf.worker.min.mjs',
  './js/vendor/tesseract/tesseract.min.js',
  './js/vendor/tesseract/worker.min.js',
  './js/vendor/tesseract/tesseract-core.wasm.js',
  './js/vendor/tesseract/tesseract-core-simd.wasm.js',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/tessdata/eng.traineddata',
  './assets/tessdata/eng.traineddata.gz'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html').then((cached) => cached || fetch(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});