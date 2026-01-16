import { useEffect, useCallback } from 'react';
import Timeline from '../components/Timeline';
import FloatingButton from '../components/FloatingButton';
import RecordModal from '../components/RecordModal';
import Stats from '../components/Stats';
import { useDiaryStore } from '../store';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

function HomePage() {
  const {
    groupedEntries,
    isLoading,
    isModalOpen,
    setModalOpen,
    loadEntries,
    saveEntry,
    deleteEntry,
  } = useDiaryStore();

  const openModal = useCallback(() => setModalOpen(true), [setModalOpen]);
  const closeModal = useCallback(() => setModalOpen(false), [setModalOpen]);

  // Keyboard shortcuts
  useKeyboardShortcuts([
    { key: 'n', action: openModal },
    { key: 'Escape', action: closeModal },
  ]);

  useEffect(() => {
    // Load entries from IndexedDB (fast)
    loadEntries();
  }, [loadEntries]);

  return (
    <>
      <main className="max-w-4xl mx-auto px-6 py-6 pb-28">
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <Stats />
            <Timeline
              groupedEntries={groupedEntries}
              onDeleteEntry={deleteEntry}
            />
          </>
        )}
      </main>

      <FloatingButton onClick={() => setModalOpen(true)} />

      <RecordModal
        isOpen={isModalOpen}
        onClose={() => setModalOpen(false)}
        onSave={saveEntry}
      />
    </>
  );
}

export default HomePage;
