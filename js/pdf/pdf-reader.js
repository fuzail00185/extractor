import { validatePdfFile } from '../utils/file.js';

const PDFJS_PATH = '../../js/vendor/pdfjs/pdf.min.mjs';
const WORKER_SRC = '../../js/vendor/pdfjs/pdf.worker.min.mjs';

let pdfjsPromise = null;

export function getPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import(PDFJS_PATH).then((mod) => {
      const pdfjs = mod.pdfjsLib || mod;
      pdfjs.GlobalWorkerOptions.workerSrc = WORKER_SRC;
      return pdfjs;
    });
  }
  return pdfjsPromise;
}

export async function openPdf(file) {
  const check = validatePdfFile(file);
  if (!check.ok) throw new Error(check.error);

  const pdfjs = await getPdfjs();
  const data = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data }).promise;
  return doc;
}

export async function getPageCount(doc) {
  return doc.numPages;
}

export async function extractTextFromPage(doc, pageNumber) {
  const page = await doc.getPage(pageNumber);
  const content = await page.getTextContent();
  page.cleanup();
  return content.items
    .map((item) => ('str' in item ? item.str : '') + (item.hasEOL ? '\n' : ' '))
    .join('')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function renderPageToCanvas(doc, pageNumber, scale = 2) {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  await page.render({ canvasContext: context, viewport }).promise;
  page.cleanup();
  return canvas;
}

export function canvasToPngBlob(canvas) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

export async function extractAllText(doc) {
  const count = doc.numPages;
  const perPage = [];
  for (let i = 1; i <= count; i++) {
    const text = await extractTextFromPage(doc, i);
    perPage.push({ pageNumber: i, text });
  }
  return perPage;
}