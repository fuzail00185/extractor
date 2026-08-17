import { openDatabase, tx, requestToPromise, idbGetAll, idbPut, idbGet, idbDelete, idbCount } from './database.js';

let dbPromise = null;

function getDb() {
  if (!dbPromise) dbPromise = openDatabase();
  return dbPromise;
}

export async function getSetting(key, fallback = null) {
  const db = await getDb();
  const row = await idbGet(db, 'settings', key);
  return row ? row.value : fallback;
}

export async function setSetting(key, value) {
  const db = await getDb();
  await idbPut(db, 'settings', { key, value });
}

export async function getAllSettings() {
  const db = await getDb();
  const rows = await idbGetAll(db, 'settings');
  const out = {};
  for (const row of rows) out[row.key] = row.value;
  return out;
}

export async function deleteSetting(key) {
  const db = await getDb();
  await idbDelete(db, 'settings', key);
}

export async function countSettings() {
  const db = await getDb();
  return await idbCount(db, 'settings');
}

export async function getSeedConfig() {
  const db = await getDb();
  const row = await idbGet(db, 'seedConfig', 'default');
  return row ? row.value : null;
}

export async function setSeedConfig(config) {
  const db = await getDb();
  await idbPut(db, 'seedConfig', { key: 'default', value: config });
}

export async function getAnyStoreCount(storeName) {
  const db = await getDb();
  return await idbCount(db, storeName);
}

export { tx, requestToPromise, openDatabase };