'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, RotateCcw, CheckCircle2, XCircle } from 'lucide-react';
import { sounds } from '@/lib/sounds';

export default function ReflexPage() {
  const [currentChar, setCurrentChar] = useState('');
  const [currentBinary, setCurrentBinary] = useState('');
  const [userInput, setUserInput] = useState('');
  const [status, setStatus] = useState<'IDLE' | 'CORRECT' | 'WRONG'>('IDLE');
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [streak, setStreak] = useState(0);

  const nextChar = useCallback(() => {
    const code = Math.floor(Math.random() * 95) + 32;
    const char = String.fromCharCode(code);
    setCurrentChar(char);
    setCurrentBinary(code.toString(2).padStart(8, '0'));
    setUserInput('');
    setStatus('IDLE');
  }, []);

  useEffect(() => {
    nextChar();
  }, [nextChar]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setUserInput(val);

    if (val === currentChar) {
      setStatus('CORRECT');
      sounds.playSuccess();
      setScore(s => s + 1);
      setStreak(s => s + 1);
      setTimeout(nextChar, 500);
    } else if (val.length >= currentChar.length && val !== currentChar) {
      // Small delay for wrong status to show
      setStatus('WRONG');
      sounds.playError();
      setStreak(0);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-8">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-500 text-sm font-bold uppercase tracking-widest border border-yellow-500/20">
          <Zap className="w-4 h-4 fill-current" />
          Reflex Training
        </div>
        <h1 className="text-4xl font-bold">ASCII Reflex</h1>
        <p className="text-gray-400">Instantly decode the binary stream into characters.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 text-center">
        <div className="glass-card p-4">
          <p className="text-xs font-bold text-gray-500 uppercase">Current Score</p>
          <p className="text-2xl font-black">{score}</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs font-bold text-gray-500 uppercase">Current Streak</p>
          <p className="text-2xl font-black text-primary">{streak}</p>
        </div>
      </div>

      <div className="glass-card p-12 flex flex-col items-center justify-center space-y-12 min-h-[400px] relative overflow-hidden">
        <div className="space-y-4 text-center">
          <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Binary Input</span>
          <div className="text-6xl md:text-8xl font-mono font-black text-primary tracking-tighter">
            {currentBinary.match(/.{1,4}/g)?.join(' ')}
          </div>
        </div>

        <div className="relative w-full max-w-xs">
          <input
            autoFocus
            type="text"
            maxLength={1}
            value={userInput}
            onChange={handleInput}
            className={`w-full text-center text-7xl font-mono p-8 rounded-2xl bg-white/5 border-2 outline-none transition-all ${
              status === 'CORRECT' ? 'border-green-500 bg-green-500/10 text-green-500' :
              status === 'WRONG' ? 'border-red-500 bg-red-500/10 text-red-500' :
              'border-border focus:border-primary'
            }`}
            placeholder="?"
          />
          <AnimatePresence>
            {status === 'CORRECT' && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -top-4 -right-4 bg-green-500 text-white p-2 rounded-full shadow-lg">
                <CheckCircle2 className="w-8 h-8" />
              </motion.div>
            )}
            {status === 'WRONG' && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -top-4 -right-4 bg-red-500 text-white p-2 rounded-full shadow-lg">
                <XCircle className="w-8 h-8" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button 
          onClick={nextChar}
          className="text-gray-500 hover:text-white transition-colors flex items-center gap-2 font-bold uppercase text-sm"
        >
          <RotateCcw className="w-4 h-4" /> Skip Character
        </button>
      </div>

      <div className="glass-card p-6 text-sm text-gray-500 leading-relaxed">
        <p className="font-bold text-gray-400 mb-2 uppercase">How to practice:</p>
        <p>Look at the 8-bit binary pattern and instantly type the corresponding ASCII character. Use this mode to build muscle memory for common competition characters.</p>
      </div>
    </div>
  );
}
