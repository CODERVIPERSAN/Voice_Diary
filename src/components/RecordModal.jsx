import { motion, AnimatePresence } from 'framer-motion';
import { X, Mic, Video, FileText, ArrowLeft, Send } from 'lucide-react';
import { useState } from 'react';
import VoiceRecorder from './VoiceRecorder';
import VideoRecorder from './VideoRecorder';

export default function RecordModal({ isOpen, onClose, onSave }) {
  const [mode, setMode] = useState(null);
  const [textNote, setTextNote] = useState('');

  const handleSaveVoice = (data) => {
    onSave({ type: 'voice', ...data });
    handleClose();
  };

  const handleSaveVideo = (data) => {
    onSave({ type: 'video', ...data });
    handleClose();
  };

  const handleSaveText = () => {
    if (textNote.trim()) {
      onSave({ type: 'text', text: textNote.trim() });
      handleClose();
    }
  };

  const handleClose = () => {
    setMode(null);
    setTextNote('');
    onClose();
  };

  const modes = [
    {
      id: 'voice',
      label: 'Voice',
      description: 'Record audio',
      icon: Mic,
      gradient: 'from-primary-500 to-primary-600',
      bg: 'from-primary-500/10 to-primary-600/5',
      border: 'border-primary-500/20 hover:border-primary-500/40',
    },
    {
      id: 'video',
      label: 'Video',
      description: 'Record video',
      icon: Video,
      gradient: 'from-rose-500 to-pink-600',
      bg: 'from-rose-500/10 to-pink-600/5',
      border: 'border-rose-500/20 hover:border-rose-500/40',
    },
    {
      id: 'text',
      label: 'Text',
      description: 'Write note',
      icon: FileText,
      gradient: 'from-amber-500 to-orange-500',
      bg: 'from-amber-500/10 to-orange-500/5',
      border: 'border-amber-500/20 hover:border-amber-500/40',
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-surface-950/80 backdrop-blur-md"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: 'spring', damping: 30, stiffness: 400 }}
            className="relative w-full max-w-md mx-4 glass-strong rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/5">
              {mode ? (
                <button
                  onClick={() => setMode(null)}
                  className="flex items-center gap-2 text-white/50 hover:text-white transition-smooth"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="text-sm font-medium">Back</span>
                </button>
              ) : (
                <h2 className="text-lg font-semibold text-white">New Entry</h2>
              )}
              <button
                onClick={handleClose}
                className="p-2 -mr-2 text-white/40 hover:text-white hover:bg-white/5 rounded-xl transition-smooth"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mode selection */}
            <AnimatePresence mode="wait">
              {!mode && (
                <motion.div
                  key="mode-select"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="p-5"
                >
                  <p className="text-sm text-white/40 mb-5">
                    Choose how you'd like to capture this moment
                  </p>

                  <div className="space-y-3">
                    {modes.map((m) => (
                      <motion.button
                        key={m.id}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setMode(m.id)}
                        className={`w-full flex items-center gap-4 p-4 bg-gradient-to-r ${m.bg} border ${m.border} rounded-2xl transition-smooth group`}
                      >
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${m.gradient} flex items-center justify-center shadow-lg`}>
                          <m.icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="text-left">
                          <p className="font-medium text-white">{m.label}</p>
                          <p className="text-xs text-white/40">{m.description}</p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Voice recorder */}
              {mode === 'voice' && (
                <motion.div
                  key="voice"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <VoiceRecorder onSave={handleSaveVoice} />
                </motion.div>
              )}

              {/* Video recorder */}
              {mode === 'video' && (
                <motion.div
                  key="video"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <VideoRecorder onSave={handleSaveVideo} />
                </motion.div>
              )}

              {/* Text input */}
              {mode === 'text' && (
                <motion.div
                  key="text"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="p-5"
                >
                  <textarea
                    value={textNote}
                    onChange={(e) => setTextNote(e.target.value)}
                    placeholder="What's on your mind today?"
                    className="input h-36 resize-none"
                    autoFocus
                  />
                  <div className="flex justify-end mt-4">
                    <button
                      onClick={handleSaveText}
                      disabled={!textNote.trim()}
                      className="btn btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Send className="w-4 h-4" />
                      Save Note
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
