'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, RotateCcw, Keyboard, Send } from 'lucide-react';
import { generateMessage, Difficulty } from '@/lib/generator';
import { textToBinaryStream } from '@/lib/encoder';
import { sounds } from '@/lib/sounds';
import BinaryDisplay from '@/components/BinaryDisplay';
import BitButton from '@/components/BitButton';

export default function SenderPage() {
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [message, setMessage] = useState('');
  const [binaryStream, setBinaryStream] = useState('');
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [errorIndex, setErrorIndex] = useState<number | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [showShortcuts, setShowShortcuts] = useState(false);

  const reset = useCallback(() => {
    const msg = generateMessage(difficulty);
    // In competition, the sender is just given a message (which is the ciphertext)
    setMessage(msg);
    setBinaryStream(textToBinaryStream(msg));
    
    setCurrentIndex(0);
    setErrorIndex(null);
    setIsFinished(false);
    setResult(null);
    setStartTime(null);
  }, [difficulty]);

  useEffect(() => {
    reset();
  }, [reset]);

  const handleInput = useCallback((bit: '0' | '1') => {
    if (isFinished || currentIndex >= binaryStream.length) return;

    if (!startTime) setStartTime(Date.now());

    if (bit === binaryStream[currentIndex]) {
      if (bit === '0') sounds.playBit0();
      else sounds.playBit1();
      setCurrentIndex(prev => prev + 1);
      setErrorIndex(null);
      
      if (currentIndex + 1 === binaryStream.length) {
        sounds.playSuccess();
        setIsFinished(true);
        setResult({
          time: ((Date.now() - (startTime || Date.now())) / 1000).toFixed(2),
          accuracy: 100,
        });
      }
    } else {
      sounds.playError();
      setErrorIndex(currentIndex);
    }
  }, [currentIndex, binaryStream, isFinished, startTime]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '0') handleInput('0');
      if (e.key === '1') handleInput('1');
      if (e.key === 'r') reset();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleInput, reset]);

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-8 px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-2xl">
            <Send className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Sender Practice</h1>
            <p className="text-gray-400">Train your binary transmission speed and rhythm.</p>
          </div>
        </div>
        {!isFinished && (
          <div className="flex flex-wrap items-center gap-2">
            {(['Easy', 'Medium', 'Hard', 'Extreme'] as Difficulty[]).map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold border transition-all ${
                  difficulty === d 
                    ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20' 
                    : 'bg-white/5 border-border text-gray-400 hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!isFinished ? (
          <motion.div
            key="practice"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card p-8 space-y-12"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                  Target Message
                </span>
                <button onClick={reset} className="text-primary text-sm font-bold hover:underline flex items-center gap-2">
                  <RefreshCw className="w-4 h-4" /> REGENERATE
                </button>
              </div>
              <div className="text-3xl md:text-5xl font-mono tracking-wider break-all bg-black/30 p-6 rounded-xl border border-border">
                {message.split('').map((char, i) => {
                  const charBinaryStart = i * 8;
                  const isCurrent = currentIndex >= charBinaryStart && currentIndex < charBinaryStart + 8;
                  const isCompleted = currentIndex >= charBinaryStart + 8;
                  return (
                    <span 
                      key={i} 
                      className={`${isCompleted ? 'text-primary' : isCurrent ? 'text-white underline decoration-primary decoration-4 underline-offset-8' : 'text-gray-600'}`}
                    >
                      {char === ' ' ? '␣' : char}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col items-center gap-12">
              <div className="flex gap-8 md:gap-16">
                <BitButton bit="0" onClick={() => handleInput('0')} shortcut="Key [0]" />
                <BitButton bit="1" onClick={() => handleInput('1')} shortcut="Key [1]" />
              </div>

              <div className="flex flex-col items-center gap-4 w-full max-w-md">
                <div className="flex items-center justify-between w-full text-sm font-bold text-gray-500 uppercase">
                  <span>Progress</span>
                  <span className="font-mono">{Math.round((currentIndex / binaryStream.length) * 100)}%</span>
                </div>
                <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-border">
                  <motion.div 
                    className="h-full bg-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${(currentIndex / binaryStream.length) * 100}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setShowShortcuts(!showShortcuts)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${showShortcuts ? 'bg-primary/10 border-primary text-primary' : 'border-border hover:bg-white/5 text-gray-400'}`}
                >
                  <Keyboard className="w-4 h-4" />
                  Shortcuts
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="results"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-8 space-y-8"
          >
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-bold text-primary italic tracking-tighter uppercase">Transmission Complete</h2>
              <div className="flex justify-center gap-8 text-2xl">
                <div><p className="text-sm font-bold text-gray-500">Time</p><p className="font-black">{result?.time}s</p></div>
                <div className="w-px h-10 bg-border self-center" />
                <div><p className="text-sm font-bold text-gray-500">Accuracy</p><p className="font-black">100%</p></div>
              </div>
            </div>

            <div className="space-y-4">
              <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Binary Stream Comparison</span>
              <BinaryDisplay binaryStream={binaryStream} currentIndex={binaryStream.length} />
            </div>

            <div className="flex justify-center pt-4">
              <button
                onClick={reset}
                className="px-10 py-4 bg-primary hover:bg-blue-600 text-white rounded-2xl font-bold text-xl shadow-xl transition-all flex items-center gap-3"
              >
                <RotateCcw className="w-6 h-6" /> NEW PRACTICE
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showShortcuts && !isFinished && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="glass-card p-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center"
          >
            <div><kbd className="px-2 py-1 bg-white/10 rounded border border-border text-primary font-mono">0</kbd> <span className="text-sm ml-2">Send 0</span></div>
            <div><kbd className="px-2 py-1 bg-white/10 rounded border border-border text-primary font-mono">1</kbd> <span className="text-sm ml-2">Send 1</span></div>
            <div><kbd className="px-2 py-1 bg-white/10 rounded border border-border text-primary font-mono">R</kbd> <span className="text-sm ml-2">Reset Message</span></div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
