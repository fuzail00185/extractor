export function isValidPhone(value) {
  const s = String(value || '').replace(/[^\d+]/g, '');
  return /^(\+?\d{10,14})$/.test(s);
}

export function isValidEmail(value) {
  const s = String(value || '').trim();
  if (!s || s === 'NA') return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

export function isValidDate(value) {
  const s = String(value || '').trim();
  if (!s || s === 'NA') return true;
  return /^\d{4}-\d{2}-\d{2}$/.test(s);
}

export function isNA(value) {
  return value === null || value === undefined || String(value).trim() === '' || String(value).trim() === 'NA';
}

export function valueOrNA(value) {
  return isNA(value) ? 'NA' : String(value).trim();
}

export function uniqueIds(arr) {
  const set = new Set(arr.filter((x) => x !== null && x !== undefined));
  return set.size === arr.length;
}