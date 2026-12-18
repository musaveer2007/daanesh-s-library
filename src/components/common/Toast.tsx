import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export const Toast: React.FC = () => {
  const { toastMessage } = useLibrary();

  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 border border-ink-primary/15 bg-ink-primary px-5 py-3.5 text-xs text-white shadow-lg"
          role="status"
          aria-live="polite"
        >
          <Check className="h-3.5 w-3.5 text-beige" />
          <span className="font-sans tracking-wide">{toastMessage}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
