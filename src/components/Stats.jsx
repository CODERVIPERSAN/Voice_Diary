import { motion } from 'framer-motion';
import { Mic, Video, FileText, Calendar } from 'lucide-react';
import { useDiaryStore } from '../store';

export default function Stats() {
  const { entries } = useDiaryStore();

  if (entries.length === 0) return null;

  const stats = {
    total: entries.length,
    voice: entries.filter(e => e.audioData || e.audioUrl).length,
    video: entries.filter(e => e.videoData || e.videoUrl).length,
    text: entries.filter(e => e.text && !e.audioData && !e.videoData).length,
    days: new Set(entries.map(e => e.date)).size,
  };

  const items = [
    { label: 'Total', value: stats.total, icon: Calendar, color: 'text-white/70' },
    { label: 'Voice', value: stats.voice, icon: Mic, color: 'text-primary-400' },
    { label: 'Video', value: stats.video, icon: Video, color: 'text-rose-400' },
    { label: 'Text', value: stats.text, icon: FileText, color: 'text-amber-400' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-4 gap-3 mb-8"
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-col items-center gap-1 p-3 rounded-xl bg-white/[0.02] border border-white/5"
        >
          <item.icon className={`w-4 h-4 ${item.color}`} />
          <span className="text-lg font-semibold text-white">{item.value}</span>
          <span className="text-[10px] text-white/40 uppercase tracking-wider">{item.label}</span>
        </div>
      ))}
    </motion.div>
  );
}
