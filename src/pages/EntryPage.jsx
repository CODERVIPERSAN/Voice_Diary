import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ArrowLeft, Trash2, Calendar, Clock, Mic, Video, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import { useDiaryStore } from '../store';
import { confirm } from '../components/ConfirmDialog';

function EntryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentEntry, isLoading, loadEntry, deleteEntry, clearCurrentEntry } = useDiaryStore();

  useEffect(() => {
    loadEntry(id);
    return () => clearCurrentEntry();
  }, [id, loadEntry, clearCurrentEntry]);

  const handleDelete = async () => {
    const confirmed = await confirm({
      title: 'Delete Entry',
      message: 'This action cannot be undone. Are you sure you want to delete this entry?',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
    });
    if (confirmed) {
      await deleteEntry(id);
      navigate('/');
    }
  };

  const getEntryType = () => {
    if (currentEntry?.audioData) return 'voice';
    if (currentEntry?.videoData) return 'video';
    return 'text';
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!currentEntry) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-[60vh] flex flex-col items-center justify-center gap-4"
      >
        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-2">
          <FileText className="w-8 h-8 text-white/20" />
        </div>
        <p className="text-white/50">Entry not found</p>
        <button
          onClick={() => navigate('/')}
          className="btn btn-ghost"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to diary
        </button>
      </motion.div>
    );
  }

  const entryType = getEntryType();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto px-6 py-8"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-white/50 hover:text-white transition-smooth"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Back</span>
        </button>

        <button
          onClick={handleDelete}
          className="p-2.5 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-smooth"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      {/* Entry Card */}
      <div className="card p-6 space-y-6">
        {/* Type indicator */}
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
            entryType === 'voice' 
              ? 'bg-primary-500/15 text-primary-400' 
              : entryType === 'video'
              ? 'bg-rose-500/15 text-rose-400'
              : 'bg-amber-500/15 text-amber-400'
          }`}>
            {entryType === 'voice' && <Mic className="w-7 h-7" />}
            {entryType === 'video' && <Video className="w-7 h-7" />}
            {entryType === 'text' && <FileText className="w-7 h-7" />}
          </div>
          <div>
            <h1 className="text-xl font-semibold text-white">
              {entryType === 'voice' && 'Voice Note'}
              {entryType === 'video' && 'Video Entry'}
              {entryType === 'text' && 'Text Note'}
            </h1>
            <div className="flex items-center gap-3 mt-1 text-sm text-white/40">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {format(new Date(currentEntry.date), 'MMM d, yyyy')}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {format(new Date(currentEntry.createdAt), 'h:mm a')}
              </span>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-white/5" />

        {/* Content */}
        <div className="space-y-4">
          {currentEntry.audioData && (
            <div className="space-y-3">
              {currentEntry.audioDuration && (
                <span className="badge badge-primary">
                  {formatDuration(currentEntry.audioDuration)}
                </span>
              )}
              <audio
                src={currentEntry.audioData}
                controls
                className="w-full"
              />
            </div>
          )}

          {currentEntry.videoData && (
            <div className="space-y-3">
              {currentEntry.videoDuration && (
                <span className="badge badge-primary">
                  {formatDuration(currentEntry.videoDuration)}
                </span>
              )}
              <video
                src={currentEntry.videoData}
                controls
                className="w-full rounded-xl bg-black"
              />
            </div>
          )}

          {currentEntry.text && (
            <p className="text-white/70 whitespace-pre-wrap leading-relaxed text-[15px]">
              {currentEntry.text}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default EntryPage;
