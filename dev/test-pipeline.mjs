import 'fake-indexeddb/auto';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { createWorker } from 'tesseract.js';

import { textSufficient } from '../js/pdf/text-extractor.js';
import { detectClassFromText } from '../js/pdf/class-detector.js';
import { detectStudentNamesFromPages } from '../js/pdf/student-detector.js';
import { buildRecordsFromNames } from '../js/students/student-service.js';
import { validateBatch } from '../js/students/validator.js';
import { studentsToCsv } from '../js/csv/csv-exporter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, 'output');

const EXPECTED = 38;

async function extractPdfText(file) {
  const data = new Uint8Array(fs.readFileSync(file));
  const doc = await getDocument({ data, useWorkerFetch: false, isEvalSupported: false, useSystemFonts: true }).promise;
  const perPage = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((it) => ('str' in it ? it.str : '') + (it.hasEOL ? '\n' : ' '))
      .join('')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    perPage.push({ pageNumber: i, text });
  }
  if (typeof doc.destroy === 'function') await doc.destroy();
  return perPage;
}

const perPage = await extractPdfText(path.join(OUT, 'sample-score-sheet.pdf'));
console.log('PDF text extraction: pages =', perPage.length);

assert.ok(textSufficient(perPage.map((p) => p.text)), 'text PDF should be sufficient');
const cls = detectClassFromText(perPage.map((p) => p.text).join('\n'));
assert.strictEqual(cls, 'JSS 2A');
console.log('PASS: class detected =', cls);

const names = detectStudentNamesFromPages(perPage);
console.log('Detected', names.length, 'names');
assert.ok(names.length >= EXPECTED, `expected >= ${EXPECTED} names, got ${names.length}`);
assert.strictEqual(names[0], 'MUSA IBRAHIM BELLO');
assert.strictEqual(names[names.length - 1], 'SAFINA LAWAL');
console.log('PASS: text pipeline extracted all students in order');

const records = await buildRecordsFromNames(names, { className: 'JSS 2A', seedConfig: {} });
assert.strictEqual(records.length, names.length);
assert.ok(records.every((r) => r.admissionNumber === 'NA'), 'admission numbers should default to NA');
const report = validateBatch(records);
assert.ok(report.errors.length === 0, 'records should validate: ' + report.errors.join(','));
const csv = studentsToCsv(records);
assert.ok(csv.split('\r\n').length === records.length + 1, 'CSV rows = students + header');
console.log('PASS: seeds + NA admission numbers + CSV export');

const worker = await createWorker('eng', 1, {
  langPath: path.join(__dirname, '../assets/tessdata'),
  gzip: true,
  cachePath: path.join(__dirname, 'output/.tess-cache')
});
const ocrLines = [];
for (let i = 1; i <= 2; i++) {
  const png = path.join(OUT, `scan-page-${i}.png`);
  const { data } = await worker.recognize(png);
  ocrLines.push(...data.text.split(/\r?\n/));
}
await worker.terminate();
console.log('OCR: extracted', ocrLines.length, 'raw lines');

const ocrNames = detectStudentNamesFromPages([{ pageNumber: 1, text: ocrLines.join('\n') }]);
console.log('OCR detected', ocrNames.length, 'names');
assert.ok(ocrNames.length >= EXPECTED * 0.8, `OCR should recover most names, got ${ocrNames.length}`);
assert.ok(ocrNames.some((n) => n.includes('MUSA')), 'should include Musa');
console.log('PASS: OCR fallback recovered names');

console.log('\nAll pipeline tests passed.');
process.exit(0);