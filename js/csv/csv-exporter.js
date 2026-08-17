import { CSV_COLUMNS, CSV_HEADERS, NA } from '../config/constants.js';
import { rowsToCsv, csvToBlob, downloadBlob } from '../utils/csv.js';
import { validateBatch } from '../students/validator.js';
import { safeFilename } from '../utils/file.js';

export function studentsToCsv(students) {
  const rows = students.map((s) =>
    CSV_COLUMNS.map((c) => {
      const v = s[c.key];
      if (c.key === 'otherName') return v === null || v === undefined ? '' : v;
      return v === null || v === undefined || v === '' ? NA : v;
    })
  );
  return rowsToCsv([CSV_HEADERS, ...rows]);
}

export function exportStudentsToCsv(students, filename = 'students.csv') {
  const report = validateBatch(students);
  if (!report.valid) {
    throw new Error('Validation failed. Fix critical errors before export.');
  }
  const csv = studentsToCsv(students);
  const { blob } = csvToBlob(csv, filename);
  downloadBlob(blob, filename);
  return { csv, report, filename };
}

export function buildExportFilename(prefix = 'students') {
  const stamp = new Date().toISOString().slice(0, 10);
  return safeFilename(prefix + '_' + stamp) + '.csv';
}