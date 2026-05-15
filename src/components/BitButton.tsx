'use client';

import { motion } from 'framer-motion';

interface BitButtonProps {
  bit: '0' | '1';
  onClick: () => void;
  shortcut: string;
}

export default function BitButton({ bit, onClick, shortcut }: BitButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`w-32 h-32 md:w-48 md:h-48 rounded-3xl flex flex-col items-center justify-center gap-2 text-6xl md:text-8xl font-bold shadow-2xl border-4 transition-all ${
        bit === '0'
          ? 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500'
          : 'bg-primary/20 border-primary text-primary hover:bg-primary/30'
      }`}
    >
      {bit}
      <span className="text-sm md:text-base font-medium opacity-50 uppercase tracking-widest">{shortcut}</span>
    </motion.button>
  );
}
