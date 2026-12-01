import React from 'react';
import { motion } from 'motion/react';
import { Logo } from './Logo';

export const EntrySplash: React.FC = () => (
  <motion.div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-[#f8f8f4] text-[#17241d]"
    initial={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.24, ease: 'easeOut' }}
    aria-label="Chargement de PAGE_237"
    role="status"
    aria-live="polite"
  >
    <div className="flex w-[min(18rem,80vw)] flex-col items-center">
      <motion.div
        initial={{ opacity: 0, y: 7 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: 'easeOut' }}
      >
        <Logo size="lg" variant="light" />
      </motion.div>
      <p className="mt-4 text-[11px] font-medium tracking-[0.16em] text-[#718077] uppercase">
        Les bonnes adresses du Cameroun
      </p>
      <div className="mt-8 h-px w-full overflow-hidden bg-[#e3e7df]" aria-hidden="true">
        <motion.div
          className="h-full origin-left bg-[#e0b949]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  </motion.div>
);
