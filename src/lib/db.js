import { openDB } from 'idb';

const DB_NAME = 'voice-diary';
const DB_VERSION = 1;
const STORE_NAME = 'entries';

export async function initDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('date', 'date');
        store.createIndex('createdAt', 'createdAt');
      }
    },
  });
}

export async function addEntry(entry) {
  const db = await initDB();
  const id = await db.add(STORE_NAME, {
    ...entry,
    createdAt: entry.createdAt || new Date().toISOString(),
  });
  return id;
}

// Add entry with a specific ID (for syncing from file system)
export async function addEntryWithId(entry) {
  const db = await initDB();
  // Use put to allow setting specific ID
  await db.put(STORE_NAME, {
    ...entry,
    createdAt: entry.createdAt || new Date().toISOString(),
  });
  return entry.id;
}

export async function getEntries() {
  const db = await initDB();
  const entries = await db.getAll(STORE_NAME);
  return entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getEntriesByDate(date) {
  const db = await initDB();
  const entries = await db.getAllFromIndex(STORE_NAME, 'date', date);
  return entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function getEntry(id) {
  const db = await initDB();
  return db.get(STORE_NAME, id);
}

export async function updateEntry(id, updates) {
  const db = await initDB();
  const entry = await db.get(STORE_NAME, id);
  if (!entry) throw new Error('Entry not found');
  const updated = { ...entry, ...updates, updatedAt: new Date().toISOString() };
  await db.put(STORE_NAME, updated);
  return updated;
}

export async function deleteEntry(id) {
  const db = await initDB();
  await db.delete(STORE_NAME, id);
}

// Group entries by date
export function groupEntriesByDate(entries) {
  const groups = {};
  entries.forEach((entry) => {
    const date = entry.date;
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(entry);
  });
  return groups;
}
