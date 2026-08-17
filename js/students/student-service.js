import { generateSeedRecord } from './seed-generator.js';
import { validateBatch } from './validator.js';
import { saveStudentsBulk, saveStudent, deleteStudent, getStudentsByImport } from '../db/students.db.js';
import { createImport, updateImport, getAllImports, getImport, deleteImport } from '../db/imports.db.js';
import { getSeedConfig } from '../db/settings.db.js';
import { DEFAULT_SEED_CONFIG } from '../config/seed.js';

export async function buildRecordsFromNames(names, { className, seedConfig } = {}) {
  const seed = Object.assign({}, DEFAULT_SEED_CONFIG, seedConfig || (await getSeedConfig()) || {});
  const records = names
    .map((name) => generateSeedRecord({ fullName: name, className, seed }))
    .filter(Boolean);
  return records;
}

export async function finalizeRecords(records, { className, seedConfig, importMeta } = {}) {
  const seed = Object.assign({}, DEFAULT_SEED_CONFIG, seedConfig || (await getSeedConfig()) || {});
  let finalized = records.map((r) => generateSeedRecord({ fullName: r.originalFullName, className: className || r.class, seed }));

  const report = validateBatch(finalized);
  return { records: finalized, report };
}

export async function saveBatch(records, importMeta) {
  const imp = await createImport(importMeta);
  const withSource = records.map((r) => ({ ...r, sourceImportId: imp.id }));
  await saveStudentsBulk(withSource);
  await updateImport(imp.id, { studentCount: withSource.length, status: 'saved' });
  return imp;
}

export async function getStudentsForImport(importId) {
  return await getStudentsByImport(importId);
}

export async function deleteStudentRecord(id) {
  await deleteStudent(id);
}

export async function updateStudentRecord(student) {
  return await saveStudent(student);
}

export async function listImports() {
  return await getAllImports();
}

export async function importById(id) {
  return await getImport(id);
}

export async function removeImport(id) {
  await deleteImport(id);
}