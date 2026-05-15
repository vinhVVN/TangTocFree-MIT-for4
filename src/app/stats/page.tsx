'use client';

import { useLocalStorage } from '@/hooks/useLocalStorage';
import { History, TrendingUp, Target, Award, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface LeaderboardEntry {
  score: number;
  accuracy: number;
  role: 'Sender' | 'Receiver';
  date: string;
}

export default function StatsPage() {
  const [leaderboard, setLeaderboard] = useLocalStorage<LeaderboardEntry[]>('competition_leaderboard', []);

  const totalSessions = leaderboard.length;
  const avgAccuracy = totalSessions > 0 
    ? leaderboard.reduce((acc, curr) => acc + curr.accuracy, 0) / totalSessions 
    : 0;
  const bestScore = totalSessions > 0 
    ? Math.max(...leaderboard.map(e => e.score)) 
    : 0;
  const perfectSessions = leaderboard.filter(e => e.accuracy === 100).length;

  const clearHistory = () => {
    if (confirm('Are you sure you want to clear all training history?')) {
      setLeaderboard([]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">Training Statistics</h1>
          <p className="text-gray-400">Track your progress and performance over time.</p>
        </div>
        <button 
          onClick={clearHistory}
          className="flex items-center gap-2 px-4 py-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-all font-bold"
        >
          <Trash2 className="w-4 h-4" />
          CLEAR ALL
        </button>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Sessions', value: totalSessions, icon: History, color: 'text-blue-500' },
          { label: 'Avg Accuracy', value: `${avgAccuracy.toFixed(1)}%`, icon: Target, color: 'text-green-500' },
          { label: 'Best Score', value: bestScore, icon: Award, color: 'text-yellow-500' },
          { label: 'Perfect Runs', value: perfectSessions, icon: TrendingUp, color: 'text-purple-500' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6 space-y-2"
          >
            <stat.icon className={`w-5 h-5 ${stat.color}`} />
            <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">{stat.label}</p>
            <p className="text-3xl font-black">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-border font-bold text-xl uppercase tracking-tighter">Recent Sessions</div>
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
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${entry.role === 'Sender' ? 'bg-blue-500/20 text-blue-500' : 'bg-green-500/20 text-green-500'}`}>
                      {entry.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono font-bold">{entry.accuracy.toFixed(1)}%</td>
                  <td className="px-6 py-4 text-right font-black text-primary">{entry.score}</td>
                </tr>
              ))}
              {leaderboard.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500 italic">No history found. Start training to see your stats here!</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
