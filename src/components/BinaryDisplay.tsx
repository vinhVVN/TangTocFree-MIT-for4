'use client';

import { motion } from 'framer-motion';

interface BinaryDisplayProps {
  binaryStream: string;
  currentIndex: number;
  errorIndex?: number | null;
}

export default function BinaryDisplay({ binaryStream, currentIndex, errorIndex }: BinaryDisplayProps) {
  const bytes = binaryStream.match(/.{1,8}/g) || [];

  return (
    <div className="flex flex-wrap gap-4 font-mono text-xl justify-center">
      {bytes.map((byte, byteIdx) => (
        <div key={byteIdx} className="p-3 bg-white/5 rounded-lg border border-border flex gap-1">
          {byte.split('').map((bit, bitIdx) => {
            const absoluteIdx = byteIdx * 8 + bitIdx;
            const isCurrent = absoluteIdx === currentIndex;
            const isCompleted = absoluteIdx < currentIndex;
            const isError = errorIndex === absoluteIdx;

            return (
              <motion.span
                key={bitIdx}
                initial={false}
                animate={{
                  scale: isCurrent ? 1.2 : 1,
                  color: isError ? '#ef4444' : isCompleted ? '#3b82f6' : isCurrent ? '#ffffff' : '#4b5563',
                }}
                className={`w-6 h-8 flex items-center justify-center rounded ${
                  isCurrent ? 'bg-primary shadow-[0_0_15px_rgba(59,130,246,0.5)]' : ''
                }`}
              >
                {bit}
              </motion.span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
