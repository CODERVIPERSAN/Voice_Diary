import { FolderOpen, AlertCircle, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { useDiaryStore } from '../store';

export default function FolderSetup() {
  const { selectFolder, isFileSystemSupported, error } = useDiaryStore();

  if (!isFileSystemSupported) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-sm text-center space-y-5"
        >
          <div className="w-16 h-16 mx-auto bg-red-500/10 rounded-2xl flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-red-400" />
          </div>
          
          <h2 className="text-xl font-semibold text-white">Browser Not Supported</h2>
          
          <p className="text-sm text-white/50 leading-relaxed">
            Your browser doesn't support the File System Access API. 
            Please use <span className="text-white/70">Chrome</span> or <span className="text-white/70">Edge</span> for local file storage.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-sm text-center space-y-6"
      >
        <div className="w-18 h-18 mx-auto bg-gradient-to-br from-primary-500/15 to-accent-500/15 rounded-2xl flex items-center justify-center">
          <FolderOpen className="w-9 h-9 text-primary-400" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-white">Connect Storage Folder</h2>
          <p className="text-sm text-white/40 leading-relaxed">
            Choose a folder to backup your diary entries. Files will be organized by date.
          </p>
        </div>

        <div className="card p-4 text-left">
          <p className="text-xs text-white/40 mb-1">Recommended:</p>
          <code className="text-primary-400 text-sm font-medium">my_diary_store_folder</code>
        </div>
        
        <button
          onClick={selectFolder}
          className="btn btn-primary w-full py-3.5"
        >
          <FolderOpen className="w-5 h-5" />
          Select Folder
        </button>

        {error && (
          <p className="text-red-400 text-sm">{error}</p>
        )}

        <div className="flex items-center justify-center gap-2 text-white/30 text-xs">
          <Shield className="w-3.5 h-3.5" />
          <span>Your data stays on your device</span>
        </div>
      </motion.div>
    </div>
  );
}
