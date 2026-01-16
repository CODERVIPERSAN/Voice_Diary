import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Mic, Video, FileText, Trash2, Play, Pause, ExternalLink } from 'lucide-react';
import { confirm } from './ConfirmDialog';

function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function DiaryEntry({ entry, onDelete }) {
  const navigate = useNavigate();
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    audio.addEventListener('timeupdate', updateProgress);
    return () => audio.removeEventListener('timeupdate', updateProgress);
  }, []);

  const handleViewEntry = () => {
    navigate(`/entry/${entry.id}`);
  };

  const handlePlayAudio = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    const confirmed = await confirm({
      title: 'Delete Entry',
      message: 'This action cannot be undone. Are you sure you want to delete this entry?',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
    });
    if (confirmed) {
      onDelete(entry.id);
    }
  };

  const time = format(new Date(entry.createdAt), 'h:mm a');
  
  const getEntryType = () => {
    if (entry.audioData || entry.audioUrl) return 'voice';
    if (entry.videoData || entry.videoUrl) return 'video';
    return 'text';
  };

  const entryType = getEntryType();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="group relative card p-5 cursor-pointer"
      onClick={handleViewEntry}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {/* Type icon */}
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            entryType === 'voice' 
              ? 'bg-primary-500/15 text-primary-400' 
              : entryType === 'video'
              ? 'bg-rose-500/15 text-rose-400'
              : 'bg-amber-500/15 text-amber-400'
          }`}>
            {entryType === 'voice' && <Mic className="w-5 h-5" />}
            {entryType === 'video' && <Video className="w-5 h-5" />}
            {entryType === 'text' && <FileText className="w-5 h-5" />}
          </div>
          
          <div>
            <p className="text-sm font-medium text-white/90">
              {entryType === 'voice' && 'Voice Note'}
              {entryType === 'video' && 'Video Entry'}
              {entryType === 'text' && 'Text Note'}
            </p>
            <p className="text-xs text-white/40">{time}</p>
          </div>
        </div>

        {/* Duration badge */}
        {(entry.audioDuration || entry.videoDuration) && (
          <span className="badge badge-primary">
            {formatDuration(entry.audioDuration || entry.videoDuration)}
          </span>
        )}
      </div>

      {/* Content Preview */}
      <div className="space-y-3" onClick={(e) => e.stopPropagation()}>
        {/* Audio player */}
        {(entry.audioData || entry.audioUrl) && (
          <div className="flex items-center gap-3">
            <audio 
              ref={audioRef} 
              src={entry.audioData || entry.audioUrl}
              onEnded={() => {
                setIsPlaying(false);
                setProgress(0);
              }}
              className="hidden"
            />
            <button
              onClick={handlePlayAudio}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-smooth ${
                isPlaying 
                  ? 'bg-primary-500 text-white glow-primary' 
                  : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
              }`}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
            </button>
            <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-100" 
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Video thumbnail */}
        {(entry.videoData || entry.videoUrl) && (
          <div className="relative aspect-video max-w-xs rounded-xl overflow-hidden bg-black/40 group/video">
            <video
              src={entry.videoData || entry.videoUrl}
              className="w-full h-full object-cover"
              muted
            />
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover/video:opacity-100 transition-opacity">
              <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                <Play className="w-5 h-5 text-white ml-0.5" />
              </div>
            </div>
          </div>
        )}

        {/* Text preview */}
        {entry.text && (
          <p className="text-sm text-white/60 leading-relaxed line-clamp-3">
            {entry.text}
          </p>
        )}
      </div>

      {/* Hover actions */}
      <div className="absolute top-4 right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-smooth">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleViewEntry();
          }}
          className="p-2 rounded-lg text-white/30 hover:text-white hover:bg-white/10 transition-smooth"
          title="Open"
        >
          <ExternalLink className="w-4 h-4" />
        </button>
        <button
          onClick={handleDelete}
          className="p-2 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-smooth"
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
