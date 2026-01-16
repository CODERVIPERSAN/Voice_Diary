import { motion, AnimatePresence } from 'framer-motion';
import { format, isToday, isYesterday, parseISO } from 'date-fns';
import DiaryEntry from './DiaryEntry';
import { Calendar, Mic, Sparkles } from 'lucide-react';

function formatDateHeader(dateStr) {
  const date = parseISO(dateStr);
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'EEEE, MMMM d');
}

function formatDateSubtitle(dateStr) {
  const date = parseISO(dateStr);
  return format(date, 'yyyy');
}

export default function Timeline({ groupedEntries, onDeleteEntry }) {
  const dates = Object.keys(groupedEntries).sort((a, b) => new Date(b) - new Date(a));

  if (dates.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-24 text-center"
      >
        <div className="relative mb-6">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center animate-float">
            <Mic className="w-10 h-10 text-primary-400" />
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-accent-500/20 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-accent-400" />
          </div>
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">Start Your Journey</h3>
        <p className="text-white/40 max-w-sm leading-relaxed">
          Capture your thoughts, memories, and moments. Tap the button below to create your first entry.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-10">
      <AnimatePresence>
        {dates.map((date, dateIndex) => (
          <motion.div
            key={date}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: dateIndex * 0.05 }}
            className="relative"
          >
            {/* Date header */}
            <div className="sticky top-[73px] z-10 py-3 -mx-6 px-6 glass-strong">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-primary-400" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">
                    {formatDateHeader(date)}
                  </h2>
                  <p className="text-xs text-white/40">
                    {formatDateSubtitle(date)} · {groupedEntries[date].length} {groupedEntries[date].length === 1 ? 'entry' : 'entries'}
                  </p>
                </div>
              </div>
            </div>

            {/* Entries for this date */}
            <div className="mt-4 space-y-3">
              {groupedEntries[date].map((entry, entryIndex) => (
                <motion.div 
                  key={entry.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: entryIndex * 0.05 }}
                >
                  <DiaryEntry entry={entry} onDelete={onDeleteEntry} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
