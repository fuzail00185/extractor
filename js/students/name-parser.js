import { titleCase, normalizeWhitespace } from '../utils/text.js';

const NAME_TOKEN = /^[A-Za-z][A-Za-z'.-]*$/;

const SECTION_WORDS = new Set([
  'nursery', 'primary', 'junior', 'senior', 'secondary', 'jss', 'sss'
]);

export function parseName(rawName) {
  const originalFullName = normalizeWhitespace(rawName);
  if (!originalFullName) return null;

  const parts = originalFullName.split(/\s+/).filter(Boolean);
  const cleanParts = parts.filter((p) => NAME_TOKEN.test(p) && !SECTION_WORDS.has(p.toLowerCase()));

  if (cleanParts.length === 0) return null;
  if (cleanParts.length === 1) {
    return {
      originalFullName,
      surname: titleCase(cleanParts[0]),
      firstName: 'NA',
      otherName: ''
    };
  }
  if (cleanParts.length === 2) {
    return {
      originalFullName,
      surname: titleCase(cleanParts[0]),
      firstName: titleCase(cleanParts[1]),
      otherName: ''
    };
  }
  return {
    originalFullName,
    surname: titleCase(cleanParts[0]),
    firstName: titleCase(cleanParts[1]),
    otherName: cleanParts.slice(2).map(titleCase).join(' ')
  };
}