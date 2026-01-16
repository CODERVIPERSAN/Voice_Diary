import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, Pause, Play, RotateCcw, Check } from 'lucide-react';
import { useMediaRecorder } from '../hooks/useMediaRecorder';

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export default function VoiceRecorder({ onSave }) {
  const {
    isRecording,
    isPaused,
    duration,
    mediaBlob,
    mediaUrl,
    error,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    resetRecording,
  } = useMediaRecorder('audio');

  useEffect(() => {
    return () => {
      if (mediaUrl) {
        URL.revokeObjectURL(mediaUrl);
      }
    };
  }, [mediaUrl]);

  const handleSave = () => {
    if (mediaBlob) {
      onSave({ blob: mediaBlob, duration, url: mediaUrl });
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 p-6 pb-8">
      {error && (
        <div className="w-full bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Waveform visualization */}
      <div className="relative w-full h-20 flex items-center justify-center">
        <AnimatePresence>
          {isRecording && !isPaused && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1"
            >
              {[...Array(16)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-1 bg-gradient-to-t from-primary-500 to-accent-400 rounded-full"
                  animate={{
                    height: [6, Math.random() * 50 + 15, 6],
                  }}
                  transition={{
                    duration: 0.4,
                    repeat: Infinity,
                    delay: i * 0.04,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {!isRecording && !mediaUrl && (
          <p className="text-white/30 text-sm">Tap to start recording</p>
        )}

        {mediaUrl && !isRecording && (
          <audio src={mediaUrl} controls className="w-full" />
        )}
      </div>

      {/* Duration */}
      <div className="text-4xl font-light text-white tracking-wider tabular-nums">
        {formatDuration(duration)}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-5">
        {!isRecording && !mediaUrl && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startRecording}
            className="w-18 h-18 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-xl glow-primary"
          >
            <Mic className="w-7 h-7 text-white" />
          </motion.button>
        )}

        {isRecording && (
          <>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={isPaused ? resumeRecording : pauseRecording}
              className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/10 hover:bg-white/10 transition-smooth"
            >
              {isPaused ? (
                <Play className="w-5 h-5 text-white ml-0.5" />
              ) : (
                <Pause className="w-5 h-5 text-white" />
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={stopRecording}
              className="w-16 h-16 rounded-full bg-rose-500 flex items-center justify-center shadow-xl"
            >
              <Square className="w-6 h-6 text-white fill-white" />
            </motion.button>
          </>
        )}

        {mediaUrl && !isRecording && (
          <>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={resetRecording}
              className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/10 hover:bg-white/10 transition-smooth"
            >
              <RotateCcw className="w-5 h-5 text-white" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSave}
              className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-xl"
            >
              <Check className="w-7 h-7 text-white" />
            </motion.button>
          </>
        )}
      </div>
    </div>
  );
}
