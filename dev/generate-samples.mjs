import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, 'output');
fs.mkdirSync(OUT, { recursive: true });

const STUDENTS = [
  'MUSA IBRAHIM BELLO', 'AISHA MOHAMMED', 'FATIMA ALI', 'UMAR ABUBAKAR',
  'AMINA SALISU', 'IBRAHIM YUSUF', 'HADIZA UMAR', 'SANI AHMED',
  'MARYAM ADAMU', 'ABUBAKAR GARBA', 'ZAINAB HASSAN', 'KABIRU MUSA',
  'SAFIYA ABDULLAHI', 'SALISU IBRAHIM', 'HALIMA SULEIMAN', 'YUSUF LAWAL',
  'RABIAT ISAH', 'NASIRU BELLO', 'AISHAU GARBA', 'MUKHTAR UMAR',
  'HASSANA MUSA', 'ABDULRAHMAN ADAM', 'KHADIJA SANI', 'ISMAILA YAKUBU',
  'NANA FATIMA', 'MUSTAPHA ALIYU', 'SUMAYYA MOHAMMED', 'HUSSAINI IBRAHIM',
  'BILKISU MUSA', 'ADAMU BELLO', 'RUKAYYAT UMAR', 'SULEIMAN HASSAN',
  'MAIMUNA IBRAHIM', 'ABDULLAHI ADAMU', 'ZAHRA AUWAL', 'NAFISAT YUSUF',
  'SHEHU SANI', 'SAFINA LAWAL'
];

function scoreRow(name, index) {
  const n = 55 + ((index * 7) % 45);
  const m = 50 + ((index * 11) % 50);
  const total = n + m;
  const grade = total >= 80 ? 'A' : total >= 60 ? 'B' : total >= 45 ? 'C' : 'D';
  const pos = 1 + (index % 18);
  return `${index + 1}. ${name.padEnd(28)} ${n}  ${m}  ${total}  ${grade}  ${pos}`;
}

async function buildTextPdf() {
  const doc = await PDFDocument.create();
  doc.setTitle('JSS 2A Score Sheet');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const chunkSize = Math.ceil(STUDENTS.length / 2);
  const chunks = [STUDENTS.slice(0, chunkSize), STUDENTS.slice(chunkSize)];

  for (const [pageIdx, chunk] of chunks.entries()) {
    const page = doc.addPage([595, 842]);
    const { height } = page.getSize();
    page.drawText('AL-ANSAR INTERNATIONAL ACADEMY', { x: 60, y: height - 70, size: 18, font: bold, color: rgb(0.1, 0.3, 0.8) });
    page.drawText('JSS 2A TERMINAL REPORT', { x: 60, y: height - 95, size: 14, font: bold });
    page.drawText('THIRD TERM 2025/2026 SESSION', { x: 60, y: height - 115, size: 11, font });
    page.drawText('NAME                              CA1  CA2  TOTAL  GRADE  POSITION', { x: 60, y: height - 145, size: 9, font: bold });

    chunk.forEach((name, i) => {
      const globalIndex = pageIdx * chunkSize + i;
      page.drawText(scoreRow(name, globalIndex), { x: 60, y: height - 165 - i * 20, size: 10, font });
    });

    page.drawText('Class Teacher: Mr. Ibrahim Musa', { x: 60, y: 70, size: 10, font });
    page.drawText('Page ' + (pageIdx + 1), { x: 60, y: 45, size: 9, font });
  }

  const bytes = await doc.save();
  const file = path.join(OUT, 'sample-score-sheet.pdf');
  fs.writeFileSync(file, bytes);
  console.log('Wrote', file, bytes.length, 'bytes');
}

async function buildScannedPdf() {
  const pngs = fs.readdirSync(OUT).filter((f) => f.startsWith('scan-page-') && f.endsWith('.png')).sort();
  if (pngs.length === 0) {
    console.log('No scan-page-*.png found; skipping scanned PDF.');
    return;
  }
  const doc = await PDFDocument.create();
  doc.setTitle('JSS 2A Scanned Score Sheet');
  for (const png of pngs) {
    const data = fs.readFileSync(path.join(OUT, png));
    const image = await doc.embedPng(data);
    const page = doc.addPage([image.width, image.height]);
    page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
  }
  const bytes = await doc.save();
  const file = path.join(OUT, 'sample-scanned.pdf');
  fs.writeFileSync(file, bytes);
  console.log('Wrote', file, bytes.length, 'bytes');
}

await buildTextPdf();
await buildScannedPdf();
console.log('Done.');
