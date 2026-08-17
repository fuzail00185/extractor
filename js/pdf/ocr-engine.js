import { renderPageToCanvas, canvasToPngBlob } from './pdf-reader.js';

const TESSERACT_SRC = '../../js/vendor/tesseract/tesseract.min.js';
const WORKER_PATH = '../../js/vendor/tesseract/worker.min.js';
const CORE_PATH = '../../js/vendor/tesseract/tesseract-core-simd.wasm.js';
const CORE_PATH_FALLBACK = '../../js/vendor/tesseract/tesseract-core.wasm.js';
const LANG_PATH = '../../assets/tessdata/';
const OCR_LANGS = 'eng';

let tesseractPromise = null;
let workerPromise = null;

function loadTesseractScript() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (tesseractPromise) return tesseractPromise;
  tesseractPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = TESSERACT_SRC;
    script.onload = () => resolve(window.Tesseract);
    script.onerror = () => reject(new Error('Failed to load Tesseract engine.'));
    document.head.appendChild(script);
  });
  return tesseractPromise;
}

function getCorePath() {
  if (window.crossOriginIsolated === false) {
    return CORE_PATH_FALLBACK;
  }
  return CORE_PATH;
}

export function ocrAvailable() {
  return typeof window !== 'undefined';
}

export async function getOcrWorker(onProgress) {
  if (workerPromise) return workerPromise;
  workerPromise = loadTesseractScript().then(async (Tesseract) => {
    const worker = await Tesseract.createWorker(OCR_LANGS, 1, {
      workerPath: WORKER_PATH,
      corePath: getCorePath(),
      langPath: LANG_PATH,
      gzip: true,
      logger: (m) => {
        if (onProgress && m.status === 'recognizing text') {
          onProgress(m.progress);
        }
      }
    });
    return worker;
  });
  return workerPromise;
}

export async function ocrPage(doc, pageNumber, onProgress) {
  const worker = await getOcrWorker(onProgress);
  const canvas = await renderPageToCanvas(doc, pageNumber, 2);
  const blob = await canvasToPngBlob(canvas);
  canvas.width = 0;
  canvas.height = 0;
  const result = await worker.recognize(blob);
  return result.data.text || '';
}

export async function terminateOcrWorker() {
  if (workerPromise) {
    try {
      const worker = await workerPromise;
      await worker.terminate();
    } catch (e) {
      /* ignore */
    }
    workerPromise = null;
  }
}