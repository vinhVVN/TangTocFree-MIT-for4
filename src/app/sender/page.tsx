'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, RotateCcw, Keyboard, ArrowRight, Lock, Unlock, Settings2 } from 'lucide-react';
import { generateMessage, Difficulty } from '@/lib/generator';
import { textToBinaryStream } from '@/lib/encoder';
import { sounds } from '@/lib/sounds';
import { encrypt, CipherOptions, CipherType } from '@/lib/cipher';
import BinaryDisplay from '@/components/BinaryDisplay';
import BitButton from '@/components/BitButton';

export default function SenderPage() {
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [plaintext, setPlaintext] = useState('');
  const [ciphertext, setCiphertext] = useState('');
  const [binaryStream, setBinaryStream] = useState('');
  const [cipherType, setCipherType] = useState<CipherType>('Caesar');
  const [cipherKey, setCipherKey] = useState<string | number>(3);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [errorIndex, setErrorIndex] = useState<number | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showVisualization, setShowVisualization] = useState(true);

  const reset = useCallback(() => {
    const msg = generateMessage(difficulty);
    const key = cipherType === 'Caesar' ? Math.floor(Math.random() * 25) + 1 : 'KEY';
    setCipherKey(key);
    
    const encrypted = encrypt(msg, { type: cipherType, key });
    setPlaintext(msg);
    setCiphertext(encrypted);
    setBinaryStream(textToBinaryStream(encrypted));
    
    setCurrentIndex(0);
    setErrorIndex(null);
    setIsFinished(false);
    setResult(null);
    setStartTime(null);
  }, [difficulty, cipherType]);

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
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Sender Practice</h1>
            <p className="text-gray-400">Encrypted binary transmission training.</p>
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

      {showVisualization && !isFinished && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="glass-card p-6 flex flex-col md:flex-row items-center justify-center gap-4 text-xs font-bold uppercase tracking-widest text-gray-500 overflow-hidden"
        >
          <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-lg border border-border">
            <Unlock className="w-3 h-3 text-green-500" /> Plaintext
          </div>
          <ArrowRight className="w-4 h-4 hidden md:block" />
          <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-lg border border-primary/20 text-primary">
            <Lock className="w-3 h-3" /> {cipherType} Key: {cipherKey}
          </div>
          <ArrowRight className="w-4 h-4 hidden md:block" />
          <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-lg border border-border">
            <Lock className="w-3 h-3 text-red-500" /> Ciphertext
          </div>
          <ArrowRight className="w-4 h-4 hidden md:block" />
          <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-lg border border-border">
            101010 Binary
          </div>
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {!isFinished ? (
          <motion.div
            key="practice"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="glass-card p-8 space-y-12"
          >
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <span className="text-sm font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                  <Unlock className="w-4 h-4" /> Plaintext
                </span>
                <div className="text-xl font-mono bg-black/30 p-4 rounded-xl border border-border break-all">
                  {plaintext}
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-primary uppercase tracking-widest flex items-center gap-2">
                    <Lock className="w-4 h-4" /> Transmitting Ciphertext
                  </span>
                  <button onClick={reset} className="text-primary text-sm font-bold hover:underline">
                    NEW MESSAGE
                  </button>
                </div>
                <div className="text-3xl font-mono tracking-wider break-all bg-primary/10 p-4 rounded-xl border border-primary/20 text-white shadow-[0_0_15px_rgba(59,130,246,0.1)]">
                  {ciphertext.split('').map((char, i) => {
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
                <button 
                  onClick={() => setShowVisualization(!showVisualization)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${showVisualization ? 'bg-primary/10 border-primary text-primary' : 'border-border hover:bg-white/5 text-gray-400'}`}
                >
                  <Settings2 className="w-4 h-4" />
                  Visual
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

            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <span className="text-sm font-bold text-gray-500 uppercase">Transformation Summary</span>
                <div className="space-y-3 bg-white/5 p-6 rounded-xl border border-border font-mono text-sm">
                  <div className="flex justify-between border-b border-border/50 pb-2">
                    <span className="text-gray-500">Plaintext:</span>
                    <span>{plaintext}</span>
                  </div>
                  <div className="flex justify-between border-b border-border/50 pb-2">
                    <span className="text-gray-500">Cipher ({cipherType}):</span>
                    <span className="text-primary">Key {cipherKey}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Ciphertext:</span>
                    <span className="text-white">{ciphertext}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">Binary Stream (Ciphertext)</span>
                <BinaryDisplay binaryStream={binaryStream} currentIndex={binaryStream.length} />
              </div>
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
