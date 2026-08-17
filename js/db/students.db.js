import { openDatabase, tx, requestToPromise, idbGetAll, idbGet, idbPut, idbDelete, idbCount } from './database.js';

let dbPromise = null;

function getDb() {
  if (!dbPromise) dbPromise = openDatabase();
  return dbPromise;
}

export async function getAllStudents() {
  const db = await getDb();
  const rows = await idbGetAll(db, 'students');
  return rows.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}

export async function getStudentsByImport(importId) {
  const db = await getDb();
  const index = tx(db, 'students').index('sourceImportId');
  return await requestToPromise(index.getAll(importId));
}

export async function getStudent(id) {
  const db = await getDb();
  return await idbGet(db, 'students', id);
}

export async function saveStudent(student) {
  const db = await getDb();
  const now = Date.now();
  if (!student.id) student.id = 'st_' + now + '_' + Math.random().toString(36).slice(2, 8);
  if (!student.createdAt) student.createdAt = now;
  student.updatedAt = now;
  await idbPut(db, 'students', student);
  return student;
}

export async function saveStudentsBulk(students) {
  const db = await getDb();
  const now = Date.now();
  for (const student of students) {
    if (!student.id) student.id = 'st_' + now + '_' + Math.random().toString(36).slice(2, 8);
    if (!student.createdAt) student.createdAt = now;
    student.updatedAt = now;
  }
  const store = tx(db, 'students', 'readwrite');
  for (const student of students) {
    store.put(student);
  }
  await new Promise((resolve, reject) => {
    store.transaction.oncomplete = () => resolve();
    store.transaction.onerror = () => reject(store.transaction.error || new Error('Bulk save failed'));
  });
  return students;
}

export async function deleteStudent(id) {
  const db = await getDb();
  await idbDelete(db, 'students', id);
}

export async function deleteStudentsBulk(ids) {
  const db = await getDb();
  const store = tx(db, 'students', 'readwrite');
  for (const id of ids) store.delete(id);
  await new Promise((resolve, reject) => {
    store.transaction.oncomplete = () => resolve();
    store.transaction.onerror = () => reject(store.transaction.error || new Error('Bulk delete failed'));
  });
}

export async function clearStudents() {
  const db = await getDb();
  await requestToPromise(tx(db, 'students', 'readwrite').clear());
}

export async function countStudents() {
  const db = await getDb();
  return await idbCount(db, 'students');
}