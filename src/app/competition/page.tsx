'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Timer as TimerIcon, Send, Download, Play, RotateCcw, Medal, History } from 'lucide-react';
import { generateMessage } from '@/lib/generator';
import { textToBinaryStream } from '@/lib/encoder';
import { calculateScore, ScoreResult } from '@/lib/scoring';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { sounds } from '@/lib/sounds';
import { encrypt, decrypt, CipherType } from '@/lib/cipher';
import BitButton from '@/components/BitButton';
import BinaryDisplay from '@/components/BinaryDisplay';
import { Lock, Unlock } from 'lucide-react';

interface LeaderboardEntry extends ScoreResult {
  role: 'Sender' | 'Receiver';
  date: string;
}

export default function CompetitionPage() {
  const [role, setRole] = useState<'Sender' | 'Receiver' | null>(null);
  const [gameState, setGameState] = useState<'IDLE' | 'COUNTDOWN' | 'PLAYING' | 'FINISHED'>('IDLE');
  const [countdown, setCountdown] = useState(3);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [plaintext, setPlaintext] = useState('');
  const [ciphertext, setCiphertext] = useState('');
  const [binaryStream, setBinaryStream] = useState('');
  const [cipherType, setCipherType] = useState<CipherType>('Caesar');
  const [cipherKey, setCipherKey] = useState<string | number>(3);
  
  // Sender specific
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Receiver specific
  const [userInput, setUserInput] = useState('');
  const [receiverBitIndex, setReceiverBitIndex] = useState(-1);
  const [isReceiverFinished, setIsReceiverFinished] = useState(false);
  
  const [leaderboard, setLeaderboard] = useLocalStorage<LeaderboardEntry[]>('competition_leaderboard', []);
  const [finalResult, setFinalResult] = useState<ScoreResult | null>(null);
  const [decodedPlaintext, setDecodedPlaintext] = useState('');

  const startCompetition = (selectedRole: 'Sender' | 'Receiver') => {
    setRole(selectedRole);
    setGameState('COUNTDOWN');
    setCountdown(3);
    
    const msg = generateMessage('Hard');
    const key = Math.floor(Math.random() * 25) + 1; // Always use Caesar for competition for now
    const encrypted = encrypt(msg, { type: 'Caesar', key });
    
    setPlaintext(msg);
    setCiphertext(encrypted);
    setCipherKey(key);
    setCipherType('Caesar');
    setBinaryStream(textToBinaryStream(encrypted));
    
    setCurrentIndex(0);
    setReceiverBitIndex(-1);
    setUserInput('');
    setDecodedPlaintext('');
    setTimeLeft(300);
    setIsReceiverFinished(false);
  };

  useEffect(() => {
    if (gameState === 'PLAYING' && role === 'Receiver' && !isReceiverFinished) {
      const interval = setInterval(() => {
        setReceiverBitIndex(prev => {
          const next = prev + 1;
          if (next >= binaryStream.length) {
            clearInterval(interval);
            setIsReceiverFinished(true);
            return prev;
          }
          if (binaryStream[next] === '0') sounds.playBit0();
          else sounds.playBit1();
          return next;
        });
      }, 500); // 500ms per bit in competition
      return () => clearInterval(interval);
    }
  }, [gameState, role, binaryStream, isReceiverFinished]);

  useEffect(() => {
    if (gameState === 'COUNTDOWN' && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (gameState === 'COUNTDOWN' && countdown === 0) {
      setGameState('PLAYING');
    }
  }, [gameState, countdown]);

  useEffect(() => {
    if (gameState === 'PLAYING' && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    } else if (gameState === 'PLAYING' && timeLeft === 0) {
      finishGame();
    }
  }, [gameState, timeLeft]);

  const finishGame = useCallback(() => {
    let result: ScoreResult;
    if (role === 'Sender') {
      const sentText = binaryStream.substring(0, currentIndex);
      const accuracy = (currentIndex / binaryStream.length) * 100;
      result = {
        score: Math.round((currentIndex / binaryStream.length) * 150),
        totalChars: plaintext.length,
        correctChars: Math.floor(plaintext.length * (currentIndex / binaryStream.length)),
        accuracy,
        penalties: 0,
        isPerfect: currentIndex === binaryStream.length
      };
    } else {
      const decrypted = decrypt(userInput, { type: cipherType, key: cipherKey });
      setDecodedPlaintext(decrypted);
      result = calculateScore(plaintext, decrypted);
    }

    setFinalResult(result);
    setGameState('FINISHED');
    
    const entry: LeaderboardEntry = {
      ...result,
      role: role!,
      date: new Date().toLocaleString()
    };
    setLeaderboard(prev => [entry, ...prev].slice(0, 50));
    
    if (result.isPerfect) sounds.playSuccess();
    else sounds.playError();
  }, [role, binaryStream, currentIndex, plaintext, userInput, cipherType, cipherKey, setLeaderboard]);

  const handleSenderInput = (bit: '0' | '1') => {
    if (gameState !== 'PLAYING') return;
    if (bit === binaryStream[currentIndex]) {
      sounds.playBit0();
      setCurrentIndex(prev => {
        const next = prev + 1;
        if (next === binaryStream.length) {
          setTimeout(finishGame, 100);
        }
        return next;
      });
    } else {
      sounds.playError();
      // Penalty in competition: stop for 1 second?
    }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-8">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-yellow-500/10 rounded-2xl">
            <Trophy className="w-8 h-8 text-yellow-500" />
          </div>
          <div>
            <h1 className="text-4xl font-bold">Competition</h1>
            <p className="text-gray-400">High-stakes binary communication simulation.</p>
          </div>
        </div>
        {gameState === 'PLAYING' && (
          <div className={`flex items-center gap-3 px-6 py-3 rounded-2xl border-2 transition-colors ${timeLeft < 30 ? 'bg-red-500/10 border-red-500 text-red-500 animate-pulse' : 'bg-white/5 border-border text-white'}`}>
            <TimerIcon className="w-6 h-6" />
            <span className="text-3xl font-mono font-bold">{formatTime(timeLeft)}</span>
          </div>
        )}
      </header>

      <AnimatePresence mode="wait">
        {gameState === 'IDLE' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid md:grid-cols-2 gap-6"
          >
            <button
              onClick={() => startCompetition('Sender')}
              className="group p-10 glass-card text-left hover:border-primary transition-all space-y-6"
            >
              <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                <Send className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-bold">Compete as Sender</h3>
                <p className="text-gray-400">Send the message as fast as possible. No errors allowed.</p>
              </div>
              <div className="pt-4 flex items-center text-primary font-bold">START CHALLENGE →</div>
            </button>

            <button
              onClick={() => startCompetition('Receiver')}
              className="group p-10 glass-card text-left hover:border-green-500 transition-all space-y-6"
            >
              <div className="w-16 h-16 rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Download className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-bold">Compete as Receiver</h3>
                <p className="text-gray-400">Receive and decode a message with maximum accuracy.</p>
              </div>
              <div className="pt-4 flex items-center text-green-500 font-bold">START CHALLENGE →</div>
            </button>
          </motion.div>
        )}

        {gameState === 'COUNTDOWN' && (
          <motion.div
            key="countdown"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-32"
          >
            <h2 className="text-2xl font-bold text-gray-500 uppercase tracking-widest mb-8">Get Ready</h2>
            <div className="text-9xl font-black text-primary drop-shadow-[0_0_30px_rgba(59,130,246,0.5)]">
              {countdown === 0 ? 'GO!' : countdown}
            </div>
          </motion.div>
        )}

        {gameState === 'PLAYING' && (
          <motion.div
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-12"
          >
            {role === 'Sender' ? (
              <div className="space-y-12">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="glass-card p-8 space-y-4">
                    <span className="text-sm font-bold text-gray-500 uppercase flex items-center gap-2">
                      <Unlock className="w-4 h-4" /> Plaintext
                    </span>
                    <div className="text-2xl font-mono text-center py-4 break-all">{plaintext}</div>
                  </div>
                  <div className="glass-card p-8 space-y-4 border-primary/20 bg-primary/5">
                    <span className="text-sm font-bold text-primary uppercase flex items-center gap-2">
                      <Lock className="w-4 h-4" /> Transmit Ciphertext ({cipherType} Key: {cipherKey})
                    </span>
                    <div className="text-3xl font-mono tracking-widest text-center py-4 break-all text-white">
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
                
                <div className="flex flex-col items-center gap-8">
                  <BinaryDisplay binaryStream={binaryStream} currentIndex={currentIndex} />
                  <div className="flex justify-center gap-12">
                    <BitButton bit="0" onClick={() => handleSenderInput('0')} shortcut="0" />
                    <BitButton bit="1" onClick={() => handleSenderInput('1')} shortcut="1" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-12">
                 <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card p-6 flex items-center justify-center gap-4 text-sm font-bold uppercase tracking-widest text-primary bg-primary/5 border-primary/20"
                  >
                    <Lock className="w-5 h-5" /> Decryption {cipherType} Key: <span className="text-2xl ml-2 text-white font-black">{cipherKey}</span>
                  </motion.div>

                 <div className="glass-card p-12 flex flex-col items-center justify-center min-h-[350px] relative overflow-hidden">
                    <AnimatePresence mode="wait">
                      {receiverBitIndex === -1 ? (
                        <motion.div key="wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-gray-500 font-bold uppercase tracking-widest animate-pulse">Waiting for Stream...</motion.div>
                      ) : isReceiverFinished ? (
                        <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-green-500 font-black text-4xl uppercase tracking-tighter italic">Stream Ended</motion.div>
                      ) : (
                        <motion.div
                          key={receiverBitIndex}
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`w-64 h-64 rounded-full flex items-center justify-center text-9xl font-black shadow-[0_0_50px_rgba(59,130,246,0.3)] ${
                            binaryStream[receiverBitIndex] === '1' ? 'bg-primary text-white' : 'bg-white/5 text-gray-500'
                          }`}
                        >
                          {binaryStream[receiverBitIndex]}
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    <div className="absolute bottom-6 left-6 text-gray-500 font-mono text-sm font-bold">
                      BIT: {Math.max(0, receiverBitIndex + 1)} / {binaryStream.length}
                    </div>
                 </div>

                 <div className="space-y-4">
                   <label className="text-sm font-bold text-gray-500 uppercase tracking-widest ml-2">Final Decoding</label>
                   <input
                      autoFocus
                      type="text"
                      className="w-full p-8 bg-white/5 border border-border rounded-2xl text-4xl font-mono text-center outline-none focus:ring-4 focus:ring-primary/20 transition-all"
                      placeholder="ENTER DECODED TEXT"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && finishGame()}
                   />
                 </div>
                 <button onClick={finishGame} className="w-full py-6 bg-primary hover:bg-blue-600 rounded-2xl font-black text-2xl shadow-xl transition-all">SUBMIT FINAL DECODING</button>
              </div>
            )}
          </motion.div>
        )}

        {gameState === 'FINISHED' && (
          <motion.div
            key="finished"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            <div className="glass-card p-12 text-center space-y-8">
              <div className="inline-flex p-4 bg-yellow-500/10 rounded-full">
                <Medal className="w-16 h-16 text-yellow-500" />
              </div>
              <div className="space-y-2">
                <h2 className="text-6xl font-black">{finalResult?.score} <span className="text-2xl text-gray-500">PTS</span></h2>
                <p className="text-gray-400 text-xl font-bold italic tracking-widest">RANK: {finalResult?.score === 150 ? 'S+' : finalResult?.score! > 130 ? 'A' : finalResult?.score! > 100 ? 'B' : 'C'}</p>
              </div>

              <div className="grid md:grid-cols-2 gap-8 text-left py-4 border-y border-border/50">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                      <Unlock className="w-3 h-3" /> Original Plaintext
                    </h3>
                    <p className="text-lg font-mono bg-white/5 p-3 rounded-lg break-all">{plaintext}</p>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                      <Lock className="w-3 h-3" /> Targeted Ciphertext
                    </h3>
                    <p className="text-lg font-mono bg-white/5 p-3 rounded-lg break-all text-gray-400 italic">{ciphertext}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-xs font-bold text-primary uppercase flex items-center gap-2">
                      <Unlock className="w-3 h-3" /> Your Recovered Plaintext
                    </h3>
                    <p className={`text-lg font-mono bg-white/5 p-3 rounded-lg break-all ${finalResult?.isPerfect ? 'text-green-500' : 'text-red-500'}`}>
                      {role === 'Receiver' ? decodedPlaintext : '(N/A for Sender)'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
                      <Lock className="w-3 h-3" /> Your Decoded Ciphertext
                    </h3>
                    <p className="text-lg font-mono bg-white/5 p-3 rounded-lg break-all text-gray-400">
                      {role === 'Receiver' ? userInput : '(N/A for Sender)'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-center gap-12 text-xl">
                <div><p className="text-gray-500 text-sm font-bold uppercase tracking-widest">Accuracy</p><p className="font-bold">{finalResult?.accuracy.toFixed(1)}%</p></div>
                <div><p className="text-gray-500 text-sm font-bold uppercase tracking-widest">Role</p><p className="font-bold text-primary">{role}</p></div>
              </div>

              <button 
                onClick={() => setGameState('IDLE')}
                className="px-12 py-4 bg-white/5 border border-border hover:bg-white/10 rounded-2xl font-bold text-xl transition-all"
              >
                BACK TO LOBBY
              </button>
            </div>

            <div className="glass-card overflow-hidden">
              <div className="p-6 border-b border-border flex items-center gap-2">
                <History className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-xl uppercase tracking-tighter">Leaderboard</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-white/5 text-gray-500 text-sm font-bold uppercase tracking-widest">
                    <tr>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Role</th>
                      <th className="px-6 py-4">Accuracy</th>
                      <th className="px-6 py-4 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {leaderboard.map((entry, i) => (
                      <tr key={i} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 text-gray-400 text-sm">{entry.date}</td>
                        <td className="px-6 py-4"><span className={`px-2 py-1 rounded text-xs font-bold ${entry.role === 'Sender' ? 'bg-blue-500/20 text-blue-500' : 'bg-green-500/20 text-green-500'}`}>{entry.role}</span></td>
                        <td className="px-6 py-4 font-mono">{entry.accuracy.toFixed(1)}%</td>
                        <td className="px-6 py-4 text-right font-bold text-primary">{entry.score}</td>
                      </tr>
                    ))}
                    {leaderboard.length === 0 && (
                      <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-500 italic">No competition entries yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
