'use client';

import { useState } from 'react';
import { X, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const asciiTable = Array.from({ length: 95 }, (_, i) => {
  const code = i + 32;
  return {
    char: code === 32 ? 'Space' : String.fromCharCode(code),
    dec: code,
    bin: code.toString(2).padStart(8, '0'),
  };
});

export default function AsciiTableModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [search, setSearch] = useState('');

  const filtered = asciiTable.filter(
    (row) =>
      row.char.toLowerCase().includes(search.toLowerCase()) ||
      row.dec.toString().includes(search) ||
      row.bin.includes(search)
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="w-full max-w-2xl max-h-[80vh] glass-card overflow-hidden flex flex-col"
          >
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2 className="text-2xl font-bold">ASCII Table Reference</h2>
              <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4 flex-grow overflow-hidden flex flex-col">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by character, decimal, or binary..."
                  className="w-full pl-10 pr-4 py-2 bg-white/5 border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none transition-all"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="flex-grow overflow-auto rounded-lg border border-border">
                <table className="w-full text-left">
                  <thead className="bg-white/5 sticky top-0">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Char</th>
                      <th className="px-4 py-3 font-semibold">Decimal</th>
                      <th className="px-4 py-3 font-semibold">Binary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filtered.map((row) => (
                      <tr key={row.dec} className="hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 font-mono text-primary font-bold">{row.char}</td>
                        <td className="px-4 py-3 font-mono">{row.dec}</td>
                        <td className="px-4 py-3 font-mono">{row.bin}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
