/**
 * Hybrid Storage for Voice Diary
 * - Uses IndexedDB for fast read/write operations
 * - Syncs to local file system in background for persistence
 * - On startup, syncs file system data to IndexedDB
 */

import * as idb from './db';
import * as fileStorage from './fileStorage';

let syncInProgress = false;
let pendingSyncs = [];

// Check if file system is available
export function isFileSystemSupported() {
  return fileStorage.isFileSystemSupported();
}

// Check if we have folder access
export function hasFolderAccess() {
  return fileStorage.hasFolderAccess();
}

// Pick diary folder and sync existing data to IndexedDB
export async function pickDiaryFolder() {
  const handle = await fileStorage.pickDiaryFolder();
  if (handle) {
    // Sync file system data to IndexedDB
    await syncFromFileSystem();
  }
  return handle;
}

// Sync all entries from file system to IndexedDB
async function syncFromFileSystem() {
  if (!fileStorage.hasFolderAccess()) return;
  
  console.log('[HybridStorage] Syncing from file system to IndexedDB...');
  
  try {
    const fileEntries = await fileStorage.getEntries();
    const idbEntries = await idb.getEntries();
    
    // Create a map of existing IDB entries by ID
    const idbMap = new Map(idbEntries.map(e => [e.id, e]));
    
    // Add/update entries from file system
    for (const entry of fileEntries) {
      if (!idbMap.has(entry.id)) {
        // Entry exists in files but not in IDB - add it
        await idb.addEntryWithId(entry);
        console.log('[HybridStorage] Added entry from file:', entry.id);
      }
    }
    
    console.log('[HybridStorage] Sync from file system complete');
  } catch (error) {
    console.error('[HybridStorage] Failed to sync from file system:', error);
  }
}

// Sync a single entry to file system in background
async function syncToFileSystem(entry) {
  if (!fileStorage.hasFolderAccess()) return;
  
  pendingSyncs.push(entry);
  
  if (syncInProgress) return;
  
  syncInProgress = true;
  
  while (pendingSyncs.length > 0) {
    const entryToSync = pendingSyncs.shift();
    try {
      await fileStorage.addEntry(entryToSync);
      console.log('[HybridStorage] Synced to file system:', entryToSync.id);
    } catch (error) {
      console.error('[HybridStorage] Failed to sync entry to file system:', error);
    }
  }
  
  syncInProgress = false;
}

// Add entry - saves to IndexedDB immediately, syncs to files in background
export async function addEntry(entry) {
  // Save to IndexedDB first (fast)
  const id = await idb.addEntry(entry);
  
  // Get the full entry with ID for file sync
  const savedEntry = await idb.getEntry(id);
  
  // Sync to file system in background (don't await)
  if (fileStorage.hasFolderAccess()) {
    syncToFileSystem({ ...savedEntry, id: String(id) }).catch(console.error);
  }
  
  return id;
}

// Get all entries from IndexedDB (fast)
export async function getEntries() {
  return idb.getEntries();
}

// Get single entry from IndexedDB
export async function getEntry(id) {
  // Try numeric ID first (IndexedDB), then string (file system)
  const numId = typeof id === 'string' ? parseInt(id, 10) : id;
  let entry = await idb.getEntry(numId);
  
  if (!entry && typeof id === 'string') {
    // Might be a file-system-only entry with string ID
    const entries = await idb.getEntries();
    entry = entries.find(e => String(e.id) === id);
  }
  
  return entry;
}

// Delete entry from both storages
export async function deleteEntry(id) {
  // Delete from IndexedDB
  const numId = typeof id === 'string' ? parseInt(id, 10) : id;
  
  try {
    await idb.deleteEntry(numId);
  } catch (e) {
    console.warn('[HybridStorage] Could not delete from IndexedDB:', e);
  }
  
  // Delete from file system in background
  if (fileStorage.hasFolderAccess()) {
    fileStorage.deleteEntry(String(id)).catch(console.error);
  }
}

// Update entry in both storages
export async function updateEntry(id, updates) {
  const numId = typeof id === 'string' ? parseInt(id, 10) : id;
  
  // Update in IndexedDB
  const updated = await idb.updateEntry(numId, updates);
  
  // Sync to file system in background
  if (fileStorage.hasFolderAccess()) {
    syncToFileSystem({ ...updated, id: String(id) }).catch(console.error);
  }
  
  return updated;
}

// Group entries by date
export function groupEntriesByDate(entries) {
  return idb.groupEntriesByDate(entries);
}

// Get entries by date
export async function getEntriesByDate(date) {
  return idb.getEntriesByDate(date);
}

// Force full sync from file system (useful for recovery)
export async function forceSync() {
  await syncFromFileSystem();
}
