export function titleCase(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/(^|[\s'-])([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase());
}

export function normalizeWhitespace(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

export function removeAccents(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function isBlank(value) {
  return value === null || value === undefined || String(value).trim() === '' || String(value).trim() === 'NA';
}

export function safeMatch(text, regex) {
  const m = String(text || '').match(regex);
  return m ? m[1] || m[0] : null;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}