import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Video, Square, RotateCcw, Check } from 'lucide-react';
import { useMediaRecorder } from '../hooks/useMediaRecorder';

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export default function VideoRecorder({ onSave }) {
  const videoPreviewRef = useRef(null);
  const {
    isRecording,
    duration,
    mediaBlob,
    mediaUrl,
    error,
    startRecording,
    stopRecording,
    resetRecording,
    getStream,
  } = useMediaRecorder('video');

  useEffect(() => {
    if (isRecording && videoPreviewRef.current) {
      const stream = getStream();
      if (stream) {
        videoPreviewRef.current.srcObject = stream;
      }
    }
  }, [isRecording, getStream]);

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
    <div className="flex flex-col items-center gap-5 p-5 pb-6">
      {error && (
        <div className="w-full bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Video preview */}
      <div className="relative w-full aspect-video bg-black/40 rounded-2xl overflow-hidden">
        {isRecording && (
          <>
            <video
              ref={videoPreviewRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
              style={{ transform: 'scaleX(-1)' }}
            />
            <div className="absolute top-3 left-3 flex items-center gap-2 bg-rose-500 px-2.5 py-1 rounded-lg">
              <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
              <span className="text-white text-xs font-semibold">REC</span>
            </div>
            <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-lg">
              <span className="text-white text-xs font-medium tabular-nums">{formatDuration(duration)}</span>
            </div>
          </>
        )}

        {!isRecording && !mediaUrl && (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-white/30">
            <Video className="w-10 h-10" />
            <p className="text-sm">Tap to start recording</p>
          </div>
        )}

        {mediaUrl && !isRecording && (
          <video
            src={mediaUrl}
            controls
            className="w-full h-full object-contain bg-black"
          />
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-5">
        {!isRecording && !mediaUrl && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startRecording}
            className="w-16 h-16 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center shadow-xl"
          >
            <Video className="w-7 h-7 text-white" />
          </motion.button>
        )}

        {isRecording && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={stopRecording}
            className="w-16 h-16 rounded-full bg-rose-500 flex items-center justify-center shadow-xl"
          >
            <Square className="w-6 h-6 text-white fill-white" />
          </motion.button>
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
