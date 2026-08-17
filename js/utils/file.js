const MAX_FILE_BYTES = 50 * 1024 * 1024;

export function validatePdfFile(file) {
  if (!file) return { ok: false, error: 'No file selected.' };
  if (file.type && file.type !== 'application/pdf') {
    return { ok: false, error: 'Selected file is not a PDF.' };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, error: 'PDF is larger than 50 MB.' };
  }
  return { ok: true };
}

export function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export async function fileToArrayBuffer(file) {
  return await file.arrayBuffer();
}

export function safeFilename(name) {
  return String(name || 'records')
    .replace(/[^a-z0-9-_]+/gi, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
}