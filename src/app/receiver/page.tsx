'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, CheckCircle2, AlertCircle } from 'lucide-react';
import { generateMessage, Difficulty } from '@/lib/generator';
import { textToBinaryStream } from '@/lib/encoder';
import { sounds } from '@/lib/sounds';
import { calculateScore, ScoreResult } from '@/lib/scoring';

const DIFFICULTY_SPEEDS = {
  Easy: 1000,
  Medium: 500,
  Hard: 250,
  Extreme: 100,
};

export default function ReceiverPage() {
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [message, setMessage] = useState('');
  const [binaryStream, setBinaryStream] = useState('');
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [isFinished, setIsFinished] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const reset = useCallback(() => {
    const msg = generateMessage(difficulty);
    setMessage(msg);
    setBinaryStream(textToBinaryStream(msg));
    setCurrentIndex(-1);
    setIsPlaying(false);
    setUserInput('');
    setIsFinished(false);
    setResult(null);
    setElapsed(0);
    setStartTime(null);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, [difficulty]);

  useEffect(() => {
    reset();
  }, [reset]);

  const togglePlay = () => {
    if (!isPlaying && currentIndex === -1) {
      setStartTime(Date.now());
    }
    setIsPlaying(!isPlaying);
  };

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prev) => {
          const next = prev + 1;
          if (next >= binaryStream.length) {
            setIsPlaying(false);
            if (intervalRef.current) clearInterval(intervalRef.current);
            return prev;
          }
          if (binaryStream[next] === '0') sounds.playBit0();
          else sounds.playBit1();
          return next;
        });
      }, DIFFICULTY_SPEEDS[difficulty]);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, binaryStream, difficulty]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && startTime) {
      timer = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, startTime]);

  const handleSubmit = () => {
    const res = calculateScore(message, userInput);
    setResult(res);
    setIsFinished(true);
    setIsPlaying(false);
    if (res.isPerfect) sounds.playSuccess();
    else sounds.playError();
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div ref={containerRef} className={`max-w-4xl mx-auto space-y-8 py-8 px-4 bg-background transition-all ${isFullscreen ? 'fixed inset-0 z-[200] flex flex-col justify-center max-w-none py-20' : ''}`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold">Receiver Practice</h1>
          <p className="text-gray-400">Decipher the bitstream in real-time.</p>
        </div>
        {!isFinished && (
          <div className="flex items-center gap-2">
            {(Object.keys(DIFFICULTY_SPEEDS) as Difficulty[]).map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                disabled={isPlaying || currentIndex !== -1}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold border transition-all ${
                  difficulty === d 
                    ? 'bg-primary border-primary text-white' 
                    : 'bg-white/5 border-border text-gray-400 hover:text-white disabled:opacity-50'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        )}
      </div>

      {!isFinished ? (
        <div className="space-y-8">
          <div className="glass-card p-12 flex flex-col items-center justify-center min-h-[400px] relative overflow-hidden">
            <AnimatePresence mode="wait">
              {currentIndex === -1 ? (
                <motion.button
                  key="start"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  onClick={togglePlay}
                  className="w-32 h-32 rounded-full bg-primary flex items-center justify-center text-white shadow-2xl shadow-primary/40 hover:scale-110 transition-transform"
                >
                  <Play className="w-12 h-12 fill-current" />
                </motion.button>
              ) : (
                <motion.div
                  key={currentIndex}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`w-64 h-64 md:w-80 md:h-80 rounded-full flex items-center justify-center text-9xl font-bold shadow-[0_0_50px_rgba(59,130,246,0.3)] transition-colors ${
                    binaryStream[currentIndex] === '1' ? 'bg-primary text-white' : 'bg-white/5 text-gray-500'
                  }`}
                >
                  {binaryStream[currentIndex]}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="absolute bottom-8 left-8 flex items-center gap-4 text-gray-500 font-mono">
              <div className="flex items-center gap-2">
                <Play className="w-4 h-4" /> {currentIndex + 1} / {binaryStream.length}
              </div>
              <div className="h-4 w-px bg-border" />
              <div>{formatTime(elapsed)}</div>
            </div>

            <div className="absolute top-8 right-8 flex gap-2">
              <button onClick={togglePlay} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
              </button>
              <button onClick={reset} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <RotateCcw className="w-6 h-6" />
              </button>
              <button onClick={toggleFullscreen} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                {isFullscreen ? <Minimize2 className="w-6 h-6" /> : <Maximize2 className="w-6 h-6" />}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-sm font-bold text-gray-500 uppercase tracking-widest">Your Decoding</label>
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="Type the message here..."
                className="flex-grow p-6 bg-white/5 border border-border rounded-xl text-3xl font-mono focus:ring-2 focus:ring-primary outline-none transition-all"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              />
              <button
                onClick={handleSubmit}
                className="px-8 py-2 bg-primary hover:bg-blue-600 text-white rounded-xl font-bold text-xl shadow-lg transition-all"
              >
                SUBMIT
              </button>
            </div>
          </div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-12 text-center space-y-8"
        >
          <div className="flex justify-center">
            {result?.isPerfect ? (
              <CheckCircle2 className="w-24 h-24 text-green-500" />
            ) : (
              <AlertCircle className="w-24 h-24 text-yellow-500" />
            )}
          </div>
          
          <div className="space-y-2">
            <h2 className="text-5xl font-bold">{result?.score} / 150</h2>
            <p className="text-gray-400 text-xl">Accuracy: {result?.accuracy.toFixed(1)}%</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 text-left py-8">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-500 uppercase">Original Message</h3>
              <p className="text-2xl font-mono bg-white/5 p-4 rounded-lg break-all">{message}</p>
            </div>
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-500 uppercase">Your Input</h3>
              <p className={`text-2xl font-mono bg-white/5 p-4 rounded-lg break-all ${result?.isPerfect ? 'text-green-500' : 'text-red-500'}`}>
                {userInput || '(Empty)'}
              </p>
            </div>
          </div>

          <button
            onClick={reset}
            className="px-12 py-4 bg-primary hover:bg-blue-600 text-white rounded-2xl font-bold text-2xl shadow-xl transition-all inline-flex items-center gap-3"
          >
            <RotateCcw className="w-6 h-6" /> TRY AGAIN
          </button>
        </motion.div>
      )}
    </div>
  );
}
