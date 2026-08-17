const HEADER_NOISE = /(^\s*(school|college|academy|institution|name|student|class|subject|position|term|session|teacher|form|principal|proprietress|proprietor|result|report|first term|second term|third term|academic session)\b.*$)/im;
const SCORE_LINE = /^(total|average|grade|position|remarks|attendance|sum|weighted)\b.*$/i;
const NUMERIC_ONLY = /^[0-9.,\s%]+$/;
const NUMBER_WORD = /^[0-9]+[.)\-]?\s*$/;
const SUBJECT_WITH_SCORE = /^[A-Z][A-Za-z' -]{2,}\s+[0-9]+\s+[0-9]+\s+[A-D0-9]+\s*$/;
const HEADING_CAPS = /^([A-Z][A-Z]+\s?)+$/;

export function cleanPageText(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const cleaned = lines.filter((line) => {
    if (NUMERIC_ONLY.test(line)) return false;
    if (NUMBER_WORD.test(line)) return false;
    if (SCORE_LINE.test(line)) return false;
    if (SUBJECT_WITH_SCORE.test(line)) return false;
    if (HEADER_NOISE.test(line)) return false;
    if (HEADING_CAPS.test(line) && line.length < 30) return false;
    return true;
  });

  return cleaned;
}

export function removeHeaderFooterLines(lines, keepRatio = 0.15) {
  const count = lines.length;
  if (count < 6) return lines;
  const headerCut = Math.max(1, Math.floor(count * keepRatio));
  const footerCut = Math.max(1, Math.floor(count * keepRatio));
  return lines.slice(headerCut, count - footerCut);
}

export function textSufficient(texts) {
  const joined = texts.map((t) => String(t || '')).join('\n');
  const totalChars = joined.length;
  const words = joined.trim() ? joined.trim().split(/\s+/).length : 0;
  const lines = joined.split(/\r?\n/).filter((l) => l.trim()).length;
  return totalChars >= 150 && (words >= 20 || lines >= 6);
}