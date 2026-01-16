import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

export default function FloatingButton({ onClick }) {
  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      title="New entry (N)"
      className="fixed bottom-8 right-8 w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 via-primary-600 to-accent-500 flex items-center justify-center shadow-xl z-30 glow-primary animate-pulse-glow group"
    >
      <Plus className="w-6 h-6 text-white group-hover:rotate-90 transition-transform duration-200" strokeWidth={2.5} />
    </motion.button>
  );
}
