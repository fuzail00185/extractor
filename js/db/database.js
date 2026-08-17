const DB_NAME = 'StudentImporterDB';
const DB_VERSION = 2;

const STORES = {
  students: { keyPath: 'id', indexes: [['class'], ['admissionNumber'], ['sourceImportId'], ['createdAt']] },
  imports: { keyPath: 'id', indexes: [['createdAt']] },
  settings: { keyPath: 'key' },
  seedConfig: { keyPath: 'key' }
};

export function dbName() {
  return DB_NAME;
}

export function dbVersion() {
  return DB_VERSION;
}

export function getStoreNames() {
  return Object.keys(STORES);
}

export function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      const oldVersion = event.oldVersion;
      for (const [name, opts] of Object.entries(STORES)) {
        if (!db.objectStoreNames.contains(name)) {
          const store = db.createObjectStore(name, { keyPath: opts.keyPath });
          for (const index of opts.indexes || []) {
            store.createIndex(index[0], index[0], { unique: false });
          }
        }
      }
      if (oldVersion < 2 && db.objectStoreNames.contains('students')) {
        const store = event.target.transaction.objectStore('students');
        if (store.indexNames.contains('admissionNumber')) {
          store.deleteIndex('admissionNumber');
          store.createIndex('admissionNumber', 'admissionNumber', { unique: false });
        }
      }
    };

    request.onsuccess = (event) => {
      const db = event.target.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };

    request.onerror = (event) => {
      reject(new Error('Failed to open IndexedDB: ' + (event.target.error && event.target.error.message)));
    };

    request.onblocked = () => {
      reject(new Error('IndexedDB upgrade blocked by another open connection.'));
    };
  });
}

export function tx(db, storeName, mode = 'readonly') {
  return db.transaction(storeName, mode).objectStore(storeName);
}

export function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('IndexedDB request failed'));
  });
}

export async function idbGetAll(db, storeName) {
  return await requestToPromise(tx(db, storeName).getAll());
}

export async function idbGet(db, storeName, key) {
  return await requestToPromise(tx(db, storeName).get(key));
}

export async function idbPut(db, storeName, value) {
  return await requestToPromise(tx(db, storeName, 'readwrite').put(value));
}

export async function idbDelete(db, storeName, key) {
  return await requestToPromise(tx(db, storeName, 'readwrite').delete(key));
}

export async function idbCount(db, storeName) {
  return await requestToPromise(tx(db, storeName).count());
}