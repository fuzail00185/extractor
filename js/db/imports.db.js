import { openDatabase, tx, requestToPromise, idbGetAll, idbGet, idbPut, idbDelete, idbCount } from './database.js';

let dbPromise = null;

function getDb() {
  if (!dbPromise) dbPromise = openDatabase();
  return dbPromise;
}

export async function createImport(meta) {
  const db = await getDb();
  const record = {
    id: 'imp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
    fileName: meta.fileName || 'Unknown',
    fileSize: meta.fileSize || 0,
    pageCount: meta.pageCount || 0,
    detectedClass: meta.detectedClass || 'NA',
    studentCount: meta.studentCount || 0,
    mode: meta.mode || 'text',
    status: meta.status || 'completed',
    createdAt: Date.now()
  };
  await idbPut(db, 'imports', record);
  return record;
}

export async function getAllImports() {
  const db = await getDb();
  const rows = await idbGetAll(db, 'imports');
  return rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function getImport(id) {
  const db = await getDb();
  return await idbGet(db, 'imports', id);
}

export async function updateImport(id, patch) {
  const db = await getDb();
  const record = (await idbGet(db, 'imports', id)) || { id };
  Object.assign(record, patch);
  await idbPut(db, 'imports', record);
  return record;
}

export async function deleteImport(id) {
  const db = await getDb();
  await idbDelete(db, 'imports', id);
}

export async function countImports() {
  const db = await getDb();
  return await idbCount(db, 'imports');
}

export async function clearImports() {
  const db = await getDb();
  await requestToPromise(tx(db, 'imports', 'readwrite').clear());
}