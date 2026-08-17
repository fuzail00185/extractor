import 'fake-indexeddb/auto';
import assert from 'node:assert';

import { openDatabase } from '../js/db/database.js';
import { saveStudent, getAllStudents, getStudent, deleteStudent, countStudents } from '../js/db/students.db.js';
import { createImport, getAllImports, countImports } from '../js/db/imports.db.js';
import { setSetting, getSetting, setSeedConfig, getSeedConfig } from '../js/db/settings.db.js';

const db = await openDatabase();
assert.strictEqual(db.name, 'StudentImporterDB');
assert.strictEqual(db.version, 2);
assert.deepStrictEqual(
  Array.from(db.objectStoreNames).sort(),
  ['students', 'imports', 'settings', 'seedConfig'].sort()
);
console.log('PASS: database opens with all four stores');

await saveStudent({ id: 'st_1', surname: 'Musa', firstName: 'Ibrahim', admissionNumber: 'PUA/2025/0001' });
await saveStudent({ id: 'st_2', surname: 'Aisha', firstName: 'Mohammed', admissionNumber: 'PUA/2025/0002' });
let all = await getAllStudents();
assert.strictEqual(all.length, 2);
assert.strictEqual(await countStudents(), 2);
const one = await getStudent('st_1');
assert.strictEqual(one.surname, 'Musa');
console.log('PASS: student create/read/count');

await deleteStudent('st_1');
all = await getAllStudents();
assert.strictEqual(all.length, 1);
console.log('PASS: student delete');

await saveStudent({ id: 'st_3', surname: 'Umar', firstName: 'Sadiq', admissionNumber: 'NA' });
await saveStudent({ id: 'st_4', surname: 'Zainab', firstName: 'Hassan', admissionNumber: 'NA' });
assert.strictEqual((await getAllStudents()).length, 3);
console.log('PASS: multiple NA admission numbers can be saved (non-unique index)');

const imp = await createImport({ fileName: 'test.pdf', fileSize: 100, pageCount: 2, studentCount: 1 });
assert.ok(imp.id);
assert.strictEqual((await getAllImports()).length, 1);
assert.strictEqual(await countImports(), 1);
console.log('PASS: import create/read/count');

await setSetting('theme', 'dark');
assert.strictEqual(await getSetting('theme'), 'dark');
await setSeedConfig({ religion: 'Islam', session: '2025/2026', phoneNumber: '08012345678', admission: { prefix: 'PUA/2025/', startingNumber: 1, padding: 4, enabled: true } });
const cfg = await getSeedConfig();
assert.strictEqual(cfg.prefix || cfg.admission.prefix, 'PUA/2025/');
console.log('PASS: settings + seedConfig persistence');

console.log('\nAll DB tests passed.');
process.exit(0);