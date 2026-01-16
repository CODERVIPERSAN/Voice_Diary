import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Mic, Video, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { useDiaryStore } from '../store';

export default function SearchBar({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { entries } = useDiaryStore();

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const results = useMemo(() => {
    if (!query.trim()) {
      return [];
    }

    const searchQuery = query.toLowerCase();
    const filtered = entries.filter((entry) => {
      if (entry.text && entry.text.toLowerCase().includes(searchQuery)) {
        return true;
      }
      if (entry.date && entry.date.includes(searchQuery)) {
        return true;
      }
      return false;
    });

    return filtered.slice(0, 5);
  }, [query, entries]);

  const handleSelect = (entry) => {
    navigate(`/entry/${entry.id}`);
    onClose();
    setQuery('');
  };

  const getEntryIcon = (entry) => {
    if (entry.audioData || entry.audioUrl) return Mic;
    if (entry.videoData || entry.videoUrl) return Video;
    return FileText;
  };

  const getEntryType = (entry) => {
    if (entry.audioData || entry.audioUrl) return 'Voice Note';
    if (entry.videoData || entry.videoUrl) return 'Video';
    return 'Text Note';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-surface-950/80 backdrop-blur-sm"
          />

          {/* Search panel */}
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="relative w-full max-w-lg glass-strong rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 p-4 border-b border-white/5">
              <Search className="w-5 h-5 text-white/40" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search entries..."
                className="flex-1 bg-transparent text-white placeholder-white/30 outline-none text-base"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="p-1 text-white/40 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Results */}
            {results.length > 0 && (
              <div className="max-h-80 overflow-y-auto">
                {results.map((entry) => {
                  const Icon = getEntryIcon(entry);
                  return (
                    <button
                      key={entry.id}
                      onClick={() => handleSelect(entry)}
                      className="w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors text-left"
                    >
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-white/50" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {entry.text ? entry.text.slice(0, 50) + (entry.text.length > 50 ? '...' : '') : getEntryType(entry)}
                        </p>
                        <p className="text-xs text-white/40">
                          {format(new Date(entry.createdAt), 'MMM d, yyyy · h:mm a')}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* No results */}
            {query && results.length === 0 && (
              <div className="p-8 text-center">
                <p className="text-white/40 text-sm">No entries found</p>
              </div>
            )}

            {/* Hint */}
            {!query && (
              <div className="p-4 text-center">
                <p className="text-white/30 text-sm">Search by text content or date</p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
