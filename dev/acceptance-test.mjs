import puppeteer from 'puppeteer';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 8099;
const BASE = `http://localhost:${PORT}/`;
const SAMPLE = path.join(__dirname, 'output', 'sample-score-sheet.pdf');
const SCANNED = path.join(__dirname, 'output', 'sample-scanned.pdf');

const server = spawn(process.execPath, [path.join(__dirname, 'serve.mjs')], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: 'ignore'
});

function waitForServer(url, ms = 15000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tick = async () => {
      try {
        const r = await fetch(url);
        if (r.ok) return resolve();
      } catch (e) {}
      if (Date.now() - start > ms) return reject(new Error('Server did not start'));
      setTimeout(tick, 250);
    };
    tick();
  });
}

const browser = await puppeteer.launch({
  headless: 'new',
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
});

let passed = 0;
function ok(name) {
  passed++;
  console.log('PASS: ' + name);
}

try {
  await waitForServer(BASE);
  const page = await browser.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.log('  [console.error]', msg.text().slice(0, 300));
  });
  page.on('pageerror', (err) => console.log('  [pageerror]', err.message.slice(0, 300)));

  await page.goto(BASE + 'index.html', { waitUntil: 'networkidle2', timeout: 30000 });
  await page.waitForSelector('#view h1', { timeout: 15000 });
  ok('app loads, dashboard renders');

  const navRoutes = await page.$$eval('#nav .nav-link', (els) => els.map((e) => e.dataset.route));
  assert.deepStrictEqual(navRoutes, ['dashboard', 'import', 'review', 'records', 'print', 'seed', 'settings']);
  ok('all seven views registered in nav');

  const swState = await page.evaluate(async () => {
    const regs = await navigator.serviceWorker.getRegistrations();
    return { count: regs.length, scope: regs[0] ? regs[0].scope : null };
  });
  assert.strictEqual(swState.count, 1);
  ok('service worker registered (scope ' + swState.scope + ')');

  await page.click('a[href="#/import"]');
  await page.waitForSelector('#pdf-file');
  ok('import view opens');

  const input = await page.$('#pdf-file');
  await input.uploadFile(SAMPLE);
  await page.waitForSelector('#go-review', { timeout: 60000 });
  const countText = await page.$eval('#go-review', (el) => el.textContent);
  assert.match(countText, /Review 38 Students/);
  ok('PDF imported: ' + countText.trim());

  const detected = await page.$eval('#import-result', (el) => (el.textContent.includes('JSS 2A') ? 'JSS 2A' : 'none'));
  assert.strictEqual(detected, 'JSS 2A');
  ok('class auto-detected as JSS 2A');

  await page.click('#go-review');
  await page.waitForSelector('#save-records', { timeout: 15000 });
  const rows = await page.$$eval('#review-table tbody tr', (trs) => trs.length);
  assert.strictEqual(rows, 38);
  ok('review table shows all 38 extracted students');

  const csvCheck = await page.evaluate(async () => {
    const { studentsToCsv } = await import('./js/csv/csv-exporter.js');
    const { parseName } = await import('./js/students/name-parser.js');
    const r = parseName('AISHA MOHAMMED');
    const csv = studentsToCsv([{ ...r, gender: 'Female', religion: 'Islam', session: '2025/2026', admissionNumber: 'PUA/2025/0001', level: 'JSS 2', class: 'JSS 2A', phoneNumber: '08012345678' }]);
    return { headers: csv.split('\r\n')[0], first: csv.split('\r\n')[1] };
  });
  assert.match(csvCheck.headers, /^Surname,First Name,Other Name,Gender,Date of Birth,Religion,/);
  assert.match(csvCheck.first, /^Aisha,Mohammed,,Female,NA,Islam,/);
  ok('CSV exporter produces exact headers and NA defaults');

  await page.click('#save-records');
  await page.waitForFunction(() => location.hash === '#/records', { timeout: 15000 });
  await page.waitForFunction(
    () => document.querySelectorAll('#records-table tbody tr').length === 38,
    { timeout: 15000 }
  );
  ok('Save to Records persisted 38 students to IndexedDB');

  await page.evaluate(async () => {
    const { countStudents } = await import('./js/db/students.db.js');
    window.__count = await countStudents();
  });
  assert.strictEqual(await page.evaluate(() => window.__count), 38);
  ok('IndexedDB student count confirmed = 38');

  await page.goto(BASE + 'index.html', { waitUntil: 'networkidle2', timeout: 30000 });
  await page.waitForSelector('#view h1');
  const persists = await page.evaluate(async () => (await import('./js/db/students.db.js')).countStudents());
  assert.strictEqual(persists, 38);
  ok('records persist across a full reload (IndexedDB is source of truth)');

  await page.click('a[href="#/records"]');
  await page.waitForFunction(
    () => document.querySelectorAll('#records-table tbody tr').length === 38,
    { timeout: 15000 }
  );
  const firstId = await page.$$eval('#records-table tbody tr', (trs) => trs[0].dataset.id);
  await page.evaluate((id) => {
    const tr = document.querySelector(`#records-table tbody tr[data-id="${id}"]`);
    tr.querySelector('[data-action="edit"]').click();
  }, firstId);
  await page.waitForSelector('#f-gender');
  await page.select('#f-gender', 'Female');
  await page.click('.modal-footer .btn-primary');
  await page.waitForFunction(() => !document.querySelector('#f-gender'), { timeout: 10000 });
  const editedGender = await page.evaluate(async (id) => {
    const { getStudent } = await import('./js/db/students.db.js');
    const s = await getStudent(id);
    return s.gender;
  }, firstId);
  assert.strictEqual(editedGender, 'Female');
  ok('edit modal updates a saved student record in IndexedDB');

  await page.click('a[href="#/seed"]');
  await page.waitForSelector('#s-phone');
  await page.$eval('#s-phone', (el) => (el.value = '08123456789'));
  await page.click('#save-seed');
  const seedSaved = await page.evaluate(async () => {
    const { getSeedConfig } = await import('./js/db/settings.db.js');
    const c = await getSeedConfig();
    return c && c.phoneNumber;
  });
  assert.strictEqual(seedSaved, '08123456789');
  ok('Seed Settings save persists to IndexedDB');

  await page.click('a[href="#/print"]');
  await page.waitForSelector('#print-selected');
  const popupPromise = new Promise((resolve) => browser.once('targetcreated', (t) => resolve(t)));
  await page.click('#print-selected');
  const popupTarget = await popupPromise;
  const popup = await popupTarget.page();
  await popup.waitForSelector('.sheet-head', { timeout: 15000 });
  const printText = await popup.evaluate(() => document.body.innerText);
  assert.match(printText, /Student Information Sheet/);
  assert.match(printText, /Admission No: NA/);
  assert.match(printText, /Musa Ibrahim Bello/i);
  ok('Print Center opens one A4 Student Information Sheet per student with full record');
  await popup.close();

  await page.click('a[href="#/import"]');
  await page.waitForSelector('#pdf-file');
  const scanInput = await page.$('#pdf-file');
  await scanInput.uploadFile(SCANNED);
  await page.waitForSelector('#go-review', { timeout: 240000 });
  const scanMatch = await page.$eval('#go-review', (el) => el.textContent.match(/(\d+)/));
  const scannedCount = parseInt(scanMatch[1], 10);
  assert.ok(scannedCount >= 28, `OCR should recover most names, got ${scannedCount}`);
  ok(`OCR fallback on scanned PDF recovered ${scannedCount} students`);

  await page.setOfflineMode(true);
  await page.goto(BASE + 'index.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForSelector('#view h1', { timeout: 15000 });
  ok('offline reload renders (service worker serves cached app without network)');

  await page.click('a[href="#/records"]');
  await page.waitForFunction(
    () => document.querySelectorAll('#records-table tbody tr').length === 38,
    { timeout: 15000 }
  );
  ok('all 38 student records accessible and listed offline');

  const cached = await page.evaluate(async (base) => {
    const keys = await caches.keys();
    const cache = await caches.open(keys[0]);
    const probes = [
      'index.html',
      'css/output.css',
      'js/app.js',
      'js/vendor/pdfjs/pdf.min.mjs',
      'js/vendor/tesseract/worker.min.js',
      'assets/tessdata/eng.traineddata.gz',
      'js/ui/views.js'
    ];
    const found = {};
    for (const p of probes) found[p] = !!(await cache.match(base + p));
    return { cacheCount: keys.length, found };
  }, BASE);
  assert.ok(cached.cacheCount >= 1);
  for (const [k, v] of Object.entries(cached.found)) {
    assert.strictEqual(v, true, 'service worker cache should contain ' + k);
  }
  ok('service worker cache holds app shell, vendor libraries and OCR data for offline use');

  console.log('\n' + passed + ' acceptance checks passed.');
} finally {
  await browser.close();
  server.kill();
}