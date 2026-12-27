// Zero-dependency IndexedDB foundation for UNNATI (Phase 8B / Phase 10a)
// Provides reliable browser storage for:
//   - importedPdfs     (actual PDF Blobs + metadata — survives full reloads!)
//   - textbookPages    (prepared for Phase 9 page text extraction)
//   - textbookChunks   (prepared for Phase 9 RAG chunking & retrieval)
//   - chapterMetadata  (cached chapter records)
//   - readingEvents    (prepared for Phase 11 active study telemetry)

const DB_NAME = 'unnati_db';
const DB_VERSION = 1;

export const IDB_STORES = {
  importedPdfs: 'importedPdfs',
  textbookPages: 'textbookPages',
  textbookChunks: 'textbookChunks',
  chapterMetadata: 'chapterMetadata',
  readingEvents: 'readingEvents',
};

let dbPromise = null;

export function isIndexedDbAvailable() {
  return typeof window !== 'undefined' && 'indexedDB' in window;
}

export function openUnnatiDb() {
  if (!isIndexedDbAvailable()) {
    return Promise.reject(new Error('IndexedDB is not supported in this browser.'));
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains(IDB_STORES.importedPdfs)) {
        db.createObjectStore(IDB_STORES.importedPdfs, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(IDB_STORES.textbookPages)) {
        const store = db.createObjectStore(IDB_STORES.textbookPages, { keyPath: 'key' });
        store.createIndex('byBook', 'bookId', { unique: false });
      }
      if (!db.objectStoreNames.contains(IDB_STORES.textbookChunks)) {
        const store = db.createObjectStore(IDB_STORES.textbookChunks, { keyPath: 'id' });
        store.createIndex('byBook', 'bookId', { unique: false });
        store.createIndex('byChapter', ['bookId', 'chapterId'], { unique: false });
      }
      if (!db.objectStoreNames.contains(IDB_STORES.chapterMetadata)) {
        db.createObjectStore(IDB_STORES.chapterMetadata, { keyPath: 'bookId' });
      }
      if (!db.objectStoreNames.contains(IDB_STORES.readingEvents)) {
        const store = db.createObjectStore(IDB_STORES.readingEvents, {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('byBook', 'bookId', { unique: false });
        store.createIndex('byDate', 'dateKey', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      dbPromise = null;
      reject(request.error || new Error('Failed to open IndexedDB'));
    };
  });

  return dbPromise;
}

function runTx(storeName, mode, executor) {
  return openUnnatiDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        let result;
        try {
          result = executor(store);
        } catch (err) {
          reject(err);
          return;
        }
        tx.oncomplete = () => resolve(result?.result ?? result);
        tx.onerror = () => reject(tx.error || new Error(`IndexedDB error in ${storeName}`));
        tx.onabort = () => reject(tx.error || new Error(`IndexedDB transaction aborted in ${storeName}`));
      })
  );
}

// --- Imported PDF persistence ---

export async function saveImportedPdf(meta, fileBlob) {
  const record = {
    ...meta,
    blob: fileBlob,
    savedAt: Date.now(),
  };
  await runTx(IDB_STORES.importedPdfs, 'readwrite', (store) => store.put(record));
  return record;
}

export async function listImportedPdfs() {
  if (!isIndexedDbAvailable()) return [];
  const records = await runTx(IDB_STORES.importedPdfs, 'readonly', (store) => store.getAll());
  return Array.isArray(records) ? records : [];
}

export async function deleteImportedPdf(id) {
  if (!isIndexedDbAvailable()) return;
  await runTx(IDB_STORES.importedPdfs, 'readwrite', (store) => store.delete(id));
}

// --- Prepared helpers for Phase 9 (RAG text/chunk storage) ---

export async function saveChapterMetadata(bookId, chapters, printedPageOffset = 0) {
  if (!isIndexedDbAvailable()) return;
  await runTx(IDB_STORES.chapterMetadata, 'readwrite', (store) =>
    store.put({ bookId, chapters, printedPageOffset, updatedAt: Date.now() })
  );
}

export async function saveTextbookPage(bookId, pdfPage, printedPage, text) {
  if (!isIndexedDbAvailable()) return;
  const key = `${bookId}:${pdfPage}`;
  await runTx(IDB_STORES.textbookPages, 'readwrite', (store) =>
    store.put({ key, bookId, pdfPage, printedPage, text, updatedAt: Date.now() })
  );
}

export async function getTextbookPage(bookId, pdfPage) {
  if (!isIndexedDbAvailable()) return null;
  try {
    const key = `${bookId}:${pdfPage}`;
    return (await runTx(IDB_STORES.textbookPages, 'readonly', (store) => store.get(key))) || null;
  } catch {
    return null;
  }
}

export async function saveTextbookChunksBatch(chunks = []) {
  if (!isIndexedDbAvailable() || chunks.length === 0) return;
  await runTx(IDB_STORES.textbookChunks, 'readwrite', (store) => {
    for (const chunk of chunks) {
      store.put(chunk);
    }
    return true;
  });
}

export async function getChunksByBook(bookId) {
  if (!isIndexedDbAvailable()) return [];
  try {
    const db = await openUnnatiDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORES.textbookChunks, 'readonly');
      const idx = tx.objectStore(IDB_STORES.textbookChunks).index('byBook');
      const req = idx.getAll(bookId);
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function recordReadingEvent(event) {
  if (!isIndexedDbAvailable()) return;
  try {
    await runTx(IDB_STORES.readingEvents, 'readwrite', (store) =>
      store.add({
        ...event,
        timestamp: event.timestamp || Date.now(),
      })
    );
  } catch {
    // ignore storage failures
  }
}

export async function listReadingEvents() {
  if (!isIndexedDbAvailable()) return [];
  try {
    const res = await runTx(IDB_STORES.readingEvents, 'readonly', (store) => store.getAll());
    return Array.isArray(res) ? res : [];
  } catch {
    return [];
  }
}

export async function getStorageDiagnostics() {
  if (!isIndexedDbAvailable()) return { available: false, importedCount: 0, chunkCount: 0, approxBytes: 0 };
  try {
    const imported = await listImportedPdfs();
    const approxBytes = imported.reduce((sum, item) => sum + (item?.blob?.size || 0), 0);
    return { available: true, importedCount: imported.length, approxBytes };
  } catch {
    return { available: false, importedCount: 0, approxBytes: 0 };
  }
}
