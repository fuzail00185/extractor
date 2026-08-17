import { CLASS_NAMES } from '../config/classes.js';
import { normalizeWhitespace } from '../utils/text.js';

const CLASS_RE =
  /\b(nursery\s*[123]?|primary\s*[1-5]?|jss\s*[123]?|j\.s\.s\.?\s*[123]?|junior\s+secondary\s*[123]?|sss\s*[123]?|s\.s\.s\.?\s*[123]?|senior\s+secondary\s*[123]?|class\s*[1-5]?)\s*[abAB]?/g;

function normalizeToken(token) {
  return token
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const LEVEL_MAP = {
  jss: 'JSS',
  'junior secondary': 'JSS',
  sss: 'SSS',
  'senior secondary': 'SSS',
  primary: 'Primary',
  nursery: 'Nursery',
  class: 'Primary'
};

function expand(token) {
  const t = normalizeToken(token);
  const m = t.match(/^(jss|sss|junior\s+secondary|senior\s+secondary|primary|nursery|class)\s*([1-5]?)\s*([ab]?)$/);
  if (!m) return [t];

  const levelLabel = LEVEL_MAP[m[1]];
  const num = m[2] || '';
  const letter = m[3] ? m[3].toUpperCase() : '';
  const base = num ? `${levelLabel} ${num}` : levelLabel;

  const candidates = [];
  if (letter) candidates.push(`${base}${letter}`);
  if (base !== levelLabel) candidates.push(`${base}A`, `${base}B`, base);
  return [...new Set(candidates)];
}

function scoreCandidate(candidate) {
  const lower = candidate.toLowerCase();
  let score = 0;
  if (/jss|junior/.test(lower)) score += 3;
  if (/sss|senior/.test(lower)) score += 3;
  if (/primary/.test(lower)) score += 2;
  if (/nursery/.test(lower)) score += 1;
  if (/[ab]$/.test(lower)) score += 1;
  return score;
}

export function detectClassFromText(text) {
  const raw = String(text || '');
  const matches = [];
  const re = new RegExp(CLASS_RE.source, 'gi');
  let m;
  while ((m = re.exec(raw)) !== null) {
    matches.push(m[0]);
  }
  if (matches.length === 0) return null;

  let best = null;
  let bestScore = -1;
  for (const token of matches) {
    for (const candidate of expand(token)) {
      const normalized = candidate.toLowerCase();
      const exact = CLASS_NAMES.find((c) => c.toLowerCase() === normalized);
      if (exact) {
        const s = scoreCandidate(candidate);
        if (s > bestScore) {
          bestScore = s;
          best = candidate;
        }
      }
    }
  }
  return best;
}

export function detectClassFromLines(lines) {
  return detectClassFromText(lines.join('\n'));
}

export { normalizeWhitespace };