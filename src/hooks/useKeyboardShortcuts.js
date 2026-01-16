import { useEffect } from 'react';

export function useKeyboardShortcuts(shortcuts) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger shortcuts when typing in inputs
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
      }

      const key = e.key.toLowerCase();
      const isMeta = e.metaKey || e.ctrlKey;

      for (const shortcut of shortcuts) {
        const matchesKey = shortcut.key.toLowerCase() === key;
        const matchesMeta = shortcut.meta ? isMeta : !isMeta;
        const matchesShift = shortcut.shift ? e.shiftKey : !e.shiftKey;

        if (matchesKey && matchesMeta && matchesShift) {
          e.preventDefault();
          shortcut.action();
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
}
