import { normalizeWhitespace } from '../utils/text.js';

const NOISE_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'this', 'that', 'total', 'average', 'grade',
  'position', 'remarks', 'attendance', 'subject', 'teacher', 'principal', 'proprietress',
  'proprietor', 'school', 'college', 'academy', 'name', 'student', 'session', 'term',
  'signature', 'date', 'class', 'level', 's/n', 'sn', 'no', 'no.', 'remarks', 'score',
  'result', 'report', 'cumulative', 'assessment', 'examination', 'termly', 'weekly',
  'class teacher', 'class teacher:', 'sn', 'serial', 's/no', 'name of student'
]);

const SECTION_WORDS = new Set([
  'nursery', 'primary', 'junior', 'senior', 'secondary', 'jss', 'sss'
]);

const TEACHER_TITLES = new Set(['mr', 'mrs', 'miss', 'ms', 'dr', 'malam', 'alhaji', 'hajiya']);

const NUM_PREFIX_RE = /^\s*(\d{1,4}[.)]?)\s+/;

function isNoiseToken(token) {
  const clean = token.toLowerCase().replace(/\./g, '').replace(/:$/g, '').trim();
  return NOISE_WORDS.has(clean) || NOISE_WORDS.has(clean.replace(/^s\/n\b/i, '').trim());
}

export function extractNameTokens(line) {
  const stripped = normalizeWhitespace(line).replace(NUM_PREFIX_RE, '');
  if (!stripped) return null;

  const tokens = stripped.split(/\s+/);
  const nameTokens = [];

  for (const token of tokens) {
    if (!/^[A-Za-z][A-Za-z'.-]*$/.test(token)) break;
    const first = token[0];
    if (!/^[A-Z]$/.test(first)) break;
    if (token.length < 2 || token.length > 30) break;
    if (SECTION_WORDS.has(token.replace(/\./g, '').toLowerCase())) break;
    nameTokens.push(token);
  }

  if (nameTokens.length < 2 || nameTokens.length > 5) return null;
  for (const token of nameTokens) {
    const clean = token.replace(/\./g, '').toLowerCase();
    if (TEACHER_TITLES.has(clean)) return null;
    if (isNoiseToken(token)) return null;
  }
  return nameTokens;
}

export function detectStudentNames(lines) {
  const seen = new Set();
  const names = [];

  for (const rawLine of lines) {
    const line = normalizeWhitespace(rawLine);
    if (!line) continue;

    const tokens = extractNameTokens(line);
    if (!tokens) continue;

    const name = tokens.join(' ');
    const key = name.toUpperCase().replace(/[^A-Z]/g, '');
    if (key.length < 6) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }

  return names;
}

export function detectStudentNamesFromPages(perPageTexts) {
  const names = [];
  const seen = new Set();
  for (const page of perPageTexts) {
    const lines = String(page.text).split(/\r?\n/);
    for (const rawLine of lines) {
      const line = normalizeWhitespace(rawLine);
      if (!line) continue;

      const tokens = extractNameTokens(line);
      if (!tokens) continue;

      const name = tokens.join(' ');
      const key = name.toUpperCase().replace(/[^A-Z]/g, '');
      if (key.length < 6) continue;
      if (seen.has(key)) continue;
      seen.add(key);
      names.push(name);
    }
  }
  return names;
}