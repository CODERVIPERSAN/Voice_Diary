/**
 * File-based storage for Voice Diary
 * Stores entries in local folder: my_diary_store_folder/
 * Structure:
 *   my_diary_store_folder/
 *     ├── index.json          (metadata for all entries)
 *     └── 2026-01-16/          (date folders)
 *         ├── entry_1.json     (entry metadata)
 *         ├── entry_1.webm     (audio/video file)
 *         └── ...
 */

let directoryHandle = null;

// Check if File System Access API is supported
export function isFileSystemSupported() {
  return 'showDirectoryPicker' in window;
}

// Request user to pick the diary folder
export async function pickDiaryFolder() {
  try {
    directoryHandle = await window.showDirectoryPicker({
      id: 'voice-diary-folder',
      mode: 'readwrite',
      startIn: 'documents',
    });
    
    // Store the permission for future sessions
    localStorage.setItem('diaryFolderName', directoryHandle.name);
    
    // Create index.json if it doesn't exist
    await ensureIndexFile();
    
    return directoryHandle;
  } catch (error) {
    if (error.name === 'AbortError') {
      console.log('User cancelled folder selection');
      return null;
    }
    throw error;
  }
}

// Check if we have folder access
export function hasFolderAccess() {
  return directoryHandle !== null;
}

// Get the directory handle
export function getDirectoryHandle() {
  return directoryHandle;
}

// Ensure index.json exists
async function ensureIndexFile() {
  if (!directoryHandle) return;
  
  try {
    await directoryHandle.getFileHandle('index.json');
  } catch {
    // Create index.json if it doesn't exist
    const fileHandle = await directoryHandle.getFileHandle('index.json', { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(JSON.stringify({ entries: [], lastUpdated: new Date().toISOString() }, null, 2));
    await writable.close();
  }
}

// Get or create date folder
async function getDateFolder(date) {
  if (!directoryHandle) throw new Error('No folder access');
  
  try {
    return await directoryHandle.getDirectoryHandle(date, { create: true });
  } catch (error) {
    console.error('Failed to get/create date folder:', error);
    throw error;
  }
}

// Read index file
async function readIndex() {
  if (!directoryHandle) return { entries: [] };
  
  try {
    const fileHandle = await directoryHandle.getFileHandle('index.json');
    const file = await fileHandle.getFile();
    const text = await file.text();
    return JSON.parse(text);
  } catch {
    return { entries: [] };
  }
}

// Write index file
async function writeIndex(data) {
  if (!directoryHandle) return;
  
  const fileHandle = await directoryHandle.getFileHandle('index.json', { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(JSON.stringify({ ...data, lastUpdated: new Date().toISOString() }, null, 2));
  await writable.close();
}

// Generate unique ID
function generateId() {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Add a new entry
export async function addEntry(entry) {
  if (!directoryHandle) throw new Error('No folder access. Please select a folder first.');
  
  const id = generateId();
  const dateFolder = await getDateFolder(entry.date);
  
  const entryData = {
    id,
    date: entry.date,
    createdAt: new Date().toISOString(),
    type: entry.audioData ? 'voice' : entry.videoData ? 'video' : 'text',
  };
  
  // Save media file if present
  if (entry.audioData) {
    const audioFileName = `${id}.webm`;
    const audioFileHandle = await dateFolder.getFileHandle(audioFileName, { create: true });
    const writable = await audioFileHandle.createWritable();
    
    // Convert base64 to blob
    const response = await fetch(entry.audioData);
    const blob = await response.blob();
    await writable.write(blob);
    await writable.close();
    
    entryData.audioFile = audioFileName;
    entryData.audioDuration = entry.audioDuration;
  }
  
  if (entry.videoData) {
    const videoFileName = `${id}.webm`;
    const videoFileHandle = await dateFolder.getFileHandle(videoFileName, { create: true });
    const writable = await videoFileHandle.createWritable();
    
    const response = await fetch(entry.videoData);
    const blob = await response.blob();
    await writable.write(blob);
    await writable.close();
    
    entryData.videoFile = videoFileName;
    entryData.videoDuration = entry.videoDuration;
  }
  
  if (entry.text) {
    entryData.text = entry.text;
  }
  
  // Save entry metadata
  const entryFileHandle = await dateFolder.getFileHandle(`${id}.json`, { create: true });
  const entryWritable = await entryFileHandle.createWritable();
  await entryWritable.write(JSON.stringify(entryData, null, 2));
  await entryWritable.close();
  
  // Update index
  const index = await readIndex();
  index.entries.push({
    id,
    date: entry.date,
    type: entryData.type,
    createdAt: entryData.createdAt,
  });
  await writeIndex(index);
  
  return id;
}

// Get all entries
export async function getEntries() {
  if (!directoryHandle) return [];
  
  const entries = [];
  
  try {
    // Iterate through date folders
    for await (const [name, handle] of directoryHandle.entries()) {
      if (handle.kind === 'directory' && /^\d{4}-\d{2}-\d{2}$/.test(name)) {
        // Read all entry JSON files in this date folder
        for await (const [fileName, fileHandle] of handle.entries()) {
          if (fileName.endsWith('.json')) {
            try {
              const file = await fileHandle.getFile();
              const text = await file.text();
              const entryData = JSON.parse(text);
              
              // Load media as data URLs for playback
              if (entryData.audioFile) {
                try {
                  const audioHandle = await handle.getFileHandle(entryData.audioFile);
                  const audioFile = await audioHandle.getFile();
                  entryData.audioData = await fileToDataUrl(audioFile);
                  entryData.audioUrl = entryData.audioData;
                } catch (e) {
                  console.warn('Could not load audio file:', e);
                }
              }
              
              if (entryData.videoFile) {
                try {
                  const videoHandle = await handle.getFileHandle(entryData.videoFile);
                  const videoFile = await videoHandle.getFile();
                  entryData.videoData = await fileToDataUrl(videoFile);
                  entryData.videoUrl = entryData.videoData;
                } catch (e) {
                  console.warn('Could not load video file:', e);
                }
              }
              
              entries.push(entryData);
            } catch (e) {
              console.warn('Failed to read entry:', fileName, e);
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Failed to read entries:', error);
  }
  
  // Sort by createdAt descending
  return entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

// Get single entry by ID
export async function getEntry(id) {
  const entries = await getEntries();
  return entries.find(e => e.id === id) || null;
}

// Delete entry
export async function deleteEntry(id) {
  if (!directoryHandle) throw new Error('No folder access');
  
  // Find the entry first
  const index = await readIndex();
  const entryMeta = index.entries.find(e => e.id === id);
  
  if (!entryMeta) {
    console.warn('Entry not found in index:', id);
    return;
  }
  
  try {
    const dateFolder = await directoryHandle.getDirectoryHandle(entryMeta.date);
    
    // Read entry to get file names
    try {
      const entryFileHandle = await dateFolder.getFileHandle(`${id}.json`);
      const file = await entryFileHandle.getFile();
      const entryData = JSON.parse(await file.text());
      
      // Delete media file
      if (entryData.audioFile) {
        try {
          await dateFolder.removeEntry(entryData.audioFile);
        } catch (e) {
          console.warn('Could not delete audio file:', e);
        }
      }
      if (entryData.videoFile) {
        try {
          await dateFolder.removeEntry(entryData.videoFile);
        } catch (e) {
          console.warn('Could not delete video file:', e);
        }
      }
      
      // Delete entry JSON
      await dateFolder.removeEntry(`${id}.json`);
    } catch (e) {
      console.warn('Could not delete entry files:', e);
    }
    
    // Check if date folder is empty and remove it
    let isEmpty = true;
    for await (const _ of dateFolder.entries()) {
      isEmpty = false;
      break;
    }
    if (isEmpty) {
      await directoryHandle.removeEntry(entryMeta.date);
    }
  } catch (e) {
    console.warn('Could not access date folder:', e);
  }
  
  // Update index
  index.entries = index.entries.filter(e => e.id !== id);
  await writeIndex(index);
}

// Update entry
export async function updateEntry(id, updates) {
  const entry = await getEntry(id);
  if (!entry) throw new Error('Entry not found');
  
  const dateFolder = await directoryHandle.getDirectoryHandle(entry.date);
  const updatedEntry = { ...entry, ...updates, updatedAt: new Date().toISOString() };
  
  // Remove runtime data URLs before saving
  delete updatedEntry.audioData;
  delete updatedEntry.audioUrl;
  delete updatedEntry.videoData;
  delete updatedEntry.videoUrl;
  
  const entryFileHandle = await dateFolder.getFileHandle(`${id}.json`, { create: true });
  const writable = await entryFileHandle.createWritable();
  await writable.write(JSON.stringify(updatedEntry, null, 2));
  await writable.close();
  
  return updatedEntry;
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

// Helper: Convert File to data URL
function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
