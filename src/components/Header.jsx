import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, RefreshCw, FolderOpen, Cloud, CloudOff, Search } from 'lucide-react';
import { useDiaryStore } from '../store';
import SearchBar from './SearchBar';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

export default function Header() {
  const { hasFolderAccess, selectFolder, syncFromFiles } = useDiaryStore();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  // Keyboard shortcuts
  useKeyboardShortcuts([
    { key: 'k', meta: true, action: openSearch },
    { key: '/', action: openSearch },
    { key: 'Escape', action: closeSearch },
  ]);

  return (
    <header className="sticky top-0 z-40 glass-strong">
      <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <div className="relative">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary-500 via-primary-600 to-accent-500 flex items-center justify-center shadow-lg glow-primary">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-surface-950 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-white" />
            </div>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white tracking-tight">Voice Diary</h1>
            <p className="text-[11px] text-white/40 font-medium">Personal Journal</p>
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2"
        >
          {/* Storage status */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full glass text-xs font-medium">
            {hasFolderAccess ? (
              <>
                <Cloud className="w-3.5 h-3.5 text-green-400" />
                <span className="text-white/60">Synced</span>
              </>
            ) : (
              <>
                <CloudOff className="w-3.5 h-3.5 text-white/30" />
                <span className="text-white/40">Local only</span>
              </>
            )}
          </div>

          {/* Search button */}
          <button
            onClick={() => setIsSearchOpen(true)}
            className="p-2.5 text-white/40 hover:text-white hover:bg-white/5 rounded-xl transition-smooth"
            title="Search (⌘K)"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          {hasFolderAccess ? (
            <button
              onClick={syncFromFiles}
              className="p-2.5 text-white/40 hover:text-white hover:bg-white/5 rounded-xl transition-smooth"
              title="Sync from files"
            >
              <RefreshCw className="w-[18px] h-[18px]" />
            </button>
          ) : (
            <button
              onClick={selectFolder}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white/70 hover:text-white hover:bg-white/5 rounded-xl transition-smooth"
              title="Connect folder for backup"
            >
              <FolderOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Connect</span>
            </button>
          )}
        </motion.div>
      </div>

      {/* Search modal */}
      <SearchBar isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </header>
  );
}
