import assert from 'node:assert';

import { parseName } from '../js/students/name-parser.js';
import { suggestGender } from '../js/students/gender-detector.js';
import { detectClassFromText, detectClassFromLines } from '../js/pdf/class-detector.js';
import { detectStudentNames, detectStudentNamesFromPages } from '../js/pdf/student-detector.js';
import { cleanPageText, textSufficient } from '../js/pdf/text-extractor.js';
import { generateSeedRecord } from '../js/students/seed-generator.js';
import { validateBatch, validateStudent } from '../js/students/validator.js';
import { studentsToCsv } from '../js/csv/csv-exporter.js';
import { CSV_HEADERS } from '../js/config/constants.js';
import { CLASS_NAMES, getLevelForClass, isValidClass } from '../js/config/classes.js';

assert.strictEqual(CLASS_NAMES.length, 28);
assert.strictEqual(getLevelForClass('JSS 2A'), 'JSS 2');
assert.strictEqual(getLevelForClass('Primary 4B'), 'Primary 4');
assert.strictEqual(isValidClass('SSS 3B'), true);
assert.strictEqual(isValidClass('Nope 9Z'), false);
console.log('PASS: class registry (28 classes, level mapping)');

const p1 = parseName('MUSA IBRAHIM BELLO');
const { originalFullName: _o1, ...p1clean } = p1;
assert.deepStrictEqual(p1clean, { surname: 'Musa', firstName: 'Ibrahim', otherName: 'Bello' });
const p2 = parseName('AISHA MOHAMMED');
assert.deepStrictEqual(p2.otherName, '');
const p3 = parseName('  fatima   ali  ');
assert.strictEqual(p3.surname, 'Fatima');
const p4 = parseName('ABUBAKAR SALIS Nursery');
assert.deepStrictEqual(p4, { originalFullName: 'ABUBAKAR SALIS Nursery', surname: 'Abubakar', firstName: 'Salis', otherName: '' });
const p5 = parseName('ABUBAKAR ABDULLAHI MAIKASUWA Nursery');
assert.deepStrictEqual(p5.otherName, 'Maikasuwa');
console.log('PASS: name parser');

assert.strictEqual(suggestGender('MUSA IBRAHIM BELLO'), 'Male');
assert.strictEqual(suggestGender('AISHA MOHAMMED'), 'Female');
assert.strictEqual(suggestGender('FATIMA ALI'), 'Female');
assert.strictEqual(suggestGender('ALHAJI BALA UMAR'), 'Male');
assert.strictEqual(suggestGender('HAJIYA SAFIYA'), 'Female');
console.log('PASS: gender detector');

const cls = detectClassFromText('AL-ANSAR ACADEMY\nJSS 2A TERMINAL REPORT\nTHIRD TERM 2025/2026');
assert.strictEqual(cls, 'JSS 2A');
const cls2 = detectClassFromText('PRIMARY 3B STUDENT LIST');
assert.strictEqual(cls2, 'Primary 3B');
const cls3 = detectClassFromLines(['Mid-Term Results', 'Nursery 2B', 'Session 2025/2026']);
assert.strictEqual(cls3, 'Nursery 2B');
console.log('PASS: class detector');

const dirty = [
  'AL-ANSAR INTERNATIONAL ACADEMY',
  'JSS 2A',
  'FIRST TERM RESULT',
  '1. MUSA IBRAHIM BELLO',
  '2. AISHA MOHAMMED',
  '3. FATIMA ALI',
  'Total 85 90 70',
  'English 45 60 55 30',
  'Mr. Adamu',
  '45 60 55'
];
const names = detectStudentNames(dirty);
assert.deepStrictEqual(names, ['MUSA IBRAHIM BELLO', 'AISHA MOHAMMED', 'FATIMA ALI']);
const namesWithSections = detectStudentNames([
  'ABUBAKAR ABDULLAHI MAIKASUWA Nursery',
  'ABUBAKAR SALIS Primary',
  'MUSA IDRIS JSS',
  'HASSAN IBRAHIM HASSAN Nursery'
]);
assert.deepStrictEqual(namesWithSections, [
  'ABUBAKAR ABDULLAHI MAIKASUWA',
  'ABUBAKAR SALIS',
  'MUSA IDRIS',
  'HASSAN IBRAHIM HASSAN'
]);
const names2 = detectStudentNamesFromPages([{ pageNumber: 1, text: '4. UMAR ABUBAKAR\nMUSA IBRAHIM BELLO\nALIYU SHEHU' }]);
assert.strictEqual(names2.length, 3);
console.log('PASS: student detector (headers/scores/noise ignored, order + dedupe, section words stripped)');

const cleaned = cleanPageText(dirty.join('\n'));
assert.ok(cleaned.includes('1. MUSA IBRAHIM BELLO') || cleaned.some((l) => l.includes('MUSA')));
assert.ok(
  textSufficient(['student name score grade\nstudent name score grade\nstudent name score grade\nstudent name score grade\nstudent name score grade\nstudent name score grade\nstudent name score grade\nstudent name score grade'])
);
console.log('PASS: text cleaning + sufficiency');

const seed = generateSeedRecord({ fullName: 'MUSA IBRAHIM BELLO', className: 'JSS 2A', seed: {} });
seed.admissionNumber = 'PUA/2025/0001';
assert.strictEqual(seed.religion, 'Islam');
assert.strictEqual(seed.session, '2025/2026');
assert.strictEqual(seed.phoneNumber, '08012345678');
assert.strictEqual(seed.level, 'JSS 2');
assert.strictEqual(seed.gender, 'Male');
assert.strictEqual(seed.dateOfBirth, 'NA');
console.log('PASS: seed generator (Islam/session/phone defaults, NA fill, level mapping)');

const v = validateStudent(seed);
assert.ok(v.errors.length === 0, 'seed record should validate cleanly: ' + v.errors.join(','));
const bad = { ...seed, surname: 'NA', gender: 'NA', class: 'ZZZ' };
const vbad = validateStudent(bad);
assert.ok(vbad.errors.length >= 3);
const report = validateBatch([seed, seed]);
assert.ok(!report.valid, 'duplicate admission numbers should fail');
console.log('PASS: validator (critical + duplicate admission detection)');

const csv = studentsToCsv([seed]);
const lines = csv.split('\r\n');
assert.strictEqual(lines[0], CSV_HEADERS.join(','));
assert.ok(lines[1].startsWith('Musa,Ibrahim,Bello,Male,NA,Islam,NA,NA,NA,JSS 2,JSS 2A,2025/2026,PUA/2025/0001'));
console.log('PASS: CSV exporter headers + row order');

console.log('\nAll logic tests passed.');
process.exit(0);