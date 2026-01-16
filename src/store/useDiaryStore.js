import { create } from 'zustand';
import { format } from 'date-fns';
import {
  addEntry,
  getEntries,
  deleteEntry,
  getEntry,
  updateEntry,
  groupEntriesByDate,
  pickDiaryFolder,
  hasFolderAccess,
  isFileSystemSupported,
  forceSync,
} from '../lib/hybridStorage';
import { toast } from '../components/Toast';

const useDiaryStore = create((set, get) => ({
  // State
  entries: [],
  groupedEntries: {},
  currentEntry: null,
  isLoading: true,
  isModalOpen: false,
  error: null,
  hasFolderAccess: false,
  isFileSystemSupported: isFileSystemSupported(),

  // Actions
  setModalOpen: (isOpen) => set({ isModalOpen: isOpen }),

  // Folder access
  checkFolderAccess: () => {
    set({ hasFolderAccess: hasFolderAccess() });
    return hasFolderAccess();
  },

  selectFolder: async () => {
    try {
      const handle = await pickDiaryFolder();
      if (handle) {
        set({ hasFolderAccess: true, error: null });
        await get().loadEntries();
        toast.success('Folder connected successfully');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to select folder:', error);
      toast.error('Failed to connect folder');
      set({ error: error.message });
      return false;
    }
  },

  loadEntries: async () => {
    set({ isLoading: true, error: null });
    try {
      const allEntries = await getEntries();
      set({
        entries: allEntries,
        groupedEntries: groupEntriesByDate(allEntries),
        isLoading: false,
      });
    } catch (error) {
      console.error('Failed to load entries:', error);
      set({ error: error.message, isLoading: false });
    }
  },

  loadEntry: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const entry = await getEntry(id);
      set({ currentEntry: entry, isLoading: false });
      return entry;
    } catch (error) {
      console.error('Failed to load entry:', error);
      set({ error: error.message, isLoading: false });
      return null;
    }
  },

  saveEntry: async (data) => {
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      let entry = { date: today };

      const processAndSave = async (dataKey, urlKey, durationKey, blob, url, duration) => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = async () => {
            entry[dataKey] = reader.result;
            entry[urlKey] = url;
            entry[durationKey] = duration;
            try {
              await addEntry(entry);
              await get().loadEntries();
              resolve();
            } catch (err) {
              reject(err);
            }
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      };

      if (data.type === 'voice') {
        await processAndSave('audioData', 'audioUrl', 'audioDuration', data.blob, data.url, data.duration);
        toast.success('Voice note saved');
      } else if (data.type === 'video') {
        await processAndSave('videoData', 'videoUrl', 'videoDuration', data.blob, data.url, data.duration);
        toast.success('Video saved');
      } else if (data.type === 'text') {
        entry.text = data.text;
        await addEntry(entry);
        await get().loadEntries();
        toast.success('Note saved');
      }

      set({ isModalOpen: false });
    } catch (error) {
      console.error('Failed to save entry:', error);
      toast.error('Failed to save entry');
      set({ error: error.message });
    }
  },

  deleteEntry: async (id) => {
    try {
      await deleteEntry(id);
      await get().loadEntries();
      toast.success('Entry deleted');
    } catch (error) {
      console.error('Failed to delete entry:', error);
      toast.error('Failed to delete entry');
      set({ error: error.message });
    }
  },

  updateEntry: async (id, updates) => {
    try {
      await updateEntry(id, updates);
      await get().loadEntries();
      // Refresh current entry if it's the one being updated
      if (get().currentEntry?.id === id) {
        await get().loadEntry(id);
      }
    } catch (error) {
      console.error('Failed to update entry:', error);
      set({ error: error.message });
    }
  },

  clearCurrentEntry: () => set({ currentEntry: null }),
  clearError: () => set({ error: null }),

  // Force sync from file system (recovery)
  syncFromFiles: async () => {
    try {
      set({ isLoading: true });
      await forceSync();
      await get().loadEntries();
      toast.success('Synced from files');
    } catch (error) {
      console.error('Failed to sync from files:', error);
      toast.error('Failed to sync');
      set({ error: error.message, isLoading: false });
    }
  },
}));

export default useDiaryStore;
