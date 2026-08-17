import { openPdf, getPageCount, extractAllText, extractTextFromPage } from './pdf-reader.js';
import { cleanPageText, textSufficient } from './text-extractor.js';
import { ocrPage, terminateOcrWorker } from './ocr-engine.js';
import { detectClassFromText } from './class-detector.js';
import { detectStudentNamesFromPages } from './student-detector.js';

const MAX_OCR_PAGES = 60;

export async function runImportPipeline(file, onProgress) {
  onProgress('Validating PDF...', 0.05);
  const doc = await openPdf(file);
  const pageCount = await getPageCount(doc);

  onProgress('Reading pages...', 0.1);
  let perPage = await extractAllText(doc);

  let mode = 'text';
  let sufficient = textSufficient(perPage.map((p) => p.text));

  if (!sufficient) {
    onProgress('Low text detected. Starting OCR...', 0.15);
    mode = 'ocr';
    perPage = [];
    const ocrLimit = Math.min(pageCount, MAX_OCR_PAGES);
    for (let i = 1; i <= ocrLimit; i++) {
      onProgress(`OCR page ${i} of ${ocrLimit}...`, 0.15 + (0.6 * i) / ocrLimit);
      const text = await ocrPage(doc, i, (progress) => {
        onProgress(`OCR page ${i}...`, 0.15 + (0.6 * (i - 1 + progress)) / ocrLimit);
      });
      perPage.push({ pageNumber: i, text });
    }
  } else {
    onProgress('Cleaning extracted text...', 0.7);
    perPage = perPage.map((p) => ({ pageNumber: p.pageNumber, text: cleanPageText(p.text).join('\n') }));
  }

  doc.destroy();

  onProgress('Detecting class...', 0.8);
  const detectedClass = detectClassFromText(perPage.map((p) => p.text).join('\n'));

  onProgress('Detecting student names...', 0.9);
  const names = detectStudentNamesFromPages(perPage);

  await terminateOcrWorker();

  onProgress('Done', 1);
  return { names, detectedClass, pageCount, mode, perPageTexts: perPage };
}