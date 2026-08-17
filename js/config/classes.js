const build = (section, level, letter) => ({
  name: `${level}${letter}`,
  section,
  level,
  label: `${section} \u00B7 ${level} ${letter}`
});

export const CLASSES = [
  // Nursery
  build('Nursery', 'Nursery 1', 'A'),
  build('Nursery', 'Nursery 1', 'B'),
  build('Nursery', 'Nursery 2', 'A'),
  build('Nursery', 'Nursery 2', 'B'),
  build('Nursery', 'Nursery 3', 'A'),
  build('Nursery', 'Nursery 3', 'B'),
  // Primary
  build('Primary', 'Primary 1', 'A'),
  build('Primary', 'Primary 1', 'B'),
  build('Primary', 'Primary 2', 'A'),
  build('Primary', 'Primary 2', 'B'),
  build('Primary', 'Primary 3', 'A'),
  build('Primary', 'Primary 3', 'B'),
  build('Primary', 'Primary 4', 'A'),
  build('Primary', 'Primary 4', 'B'),
  build('Primary', 'Primary 5', 'A'),
  build('Primary', 'Primary 5', 'B'),
  // Junior Secondary
  build('Junior Secondary', 'JSS 1', 'A'),
  build('Junior Secondary', 'JSS 1', 'B'),
  build('Junior Secondary', 'JSS 2', 'A'),
  build('Junior Secondary', 'JSS 2', 'B'),
  build('Junior Secondary', 'JSS 3', 'A'),
  build('Junior Secondary', 'JSS 3', 'B'),
  // Senior Secondary
  build('Senior Secondary', 'SSS 1', 'A'),
  build('Senior Secondary', 'SSS 1', 'B'),
  build('Senior Secondary', 'SSS 2', 'A'),
  build('Senior Secondary', 'SSS 2', 'B'),
  build('Senior Secondary', 'SSS 3', 'A'),
  build('Senior Secondary', 'SSS 3', 'B')
];

export const CLASS_NAMES = CLASSES.map((c) => c.name);

const byName = new Map(CLASSES.map((c) => [c.name, c]));

export function getClass(name) {
  return byName.get(name) || null;
}

export function getLevelForClass(name) {
  const c = getClass(name);
  return c ? c.level : null;
}

export function getSectionForClass(name) {
  const c = getClass(name);
  return c ? c.section : null;
}

export function isValidClass(name) {
  return byName.has(name);
}

export const SECTIONS = ['Nursery', 'Primary', 'Junior Secondary', 'Senior Secondary'];