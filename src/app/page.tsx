'use client';

import Link from 'next/link';
import { Send, Download, Trophy, Keyboard, Info, History } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import AsciiTableModal from '@/components/AsciiTableModal';

const modes = [
  {
    title: 'Sender Practice',
    description: 'Practice sending binary streams by clicking large buttons or using keyboard shortcuts. Focus on speed and rhythm.',
    href: '/sender',
    icon: Send,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
  },
  {
    title: 'Receiver Practice',
    description: 'Decipher flashing binary bits in real-time. Test your visual decoding speed and character reflex.',
    href: '/receiver',
    icon: Download,
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
  },
  {
    title: 'Competition',
    description: 'Full simulation with countdown, scoring, and penalties. Compete for the top spot on the local leaderboard.',
    href: '/competition',
    icon: Trophy,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
  },
];

export default function Home() {
  const [isAsciiOpen, setIsAsciiOpen] = useState(false);

  return (
    <div className="space-y-12 py-8">
      <header className="text-center space-y-4 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-bold tracking-wider uppercase border border-primary/20"
        >
          <Keyboard className="w-4 h-4" />
          Binary Communication Training
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight"
        >
          Master the <span className="text-primary italic">Bitstream</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-gray-400 text-lg md:text-xl"
        >
          The ultimate practice platform for binary communication competitions. 
          Train your sender rhythm, receiver reflex, and perfect your score.
        </motion.p>
      </header>

      <div className="grid md:grid-cols-3 gap-6">
        {modes.map((mode, index) => (
          <motion.div
            key={mode.href}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + index * 0.1 }}
          >
            <Link
              href={mode.href}
              className="group block p-8 glass-card hover:bg-white/5 transition-all hover:scale-[1.02] h-full"
            >
              <div className={`w-14 h-14 rounded-2xl ${mode.bgColor} ${mode.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <mode.icon className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">{mode.title}</h3>
              <p className="text-gray-400 leading-relaxed mb-6">{mode.description}</p>
              <div className="flex items-center text-sm font-bold text-primary group-hover:gap-3 gap-2 transition-all">
                GET STARTED <span className="text-lg">→</span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        <button
          onClick={() => setIsAsciiOpen(true)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 border border-border hover:bg-white/10 transition-all font-bold"
        >
          <Info className="w-5 h-5 text-primary" />
          ASCII Table Reference
        </button>
        <Link
          href="/stats"
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 border border-border hover:bg-white/10 transition-all font-bold"
        >
          <History className="w-5 h-5 text-primary" />
          Training History
        </Link>
      </div>

      <AsciiTableModal isOpen={isAsciiOpen} onClose={() => setIsAsciiOpen(false)} />
    </div>
  );
}
