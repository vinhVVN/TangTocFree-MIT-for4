'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Binary, Send, Download, Trophy, Settings, Menu, X, Zap, History, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { sounds } from '@/lib/sounds';

const navItems = [
  { name: 'Home', href: '/', icon: Binary },
  { name: 'Sender', href: '/sender', icon: Send },
  { name: 'Receiver', href: '/receiver', icon: Download },
  { name: 'Reflex', href: '/reflex', icon: Zap },
  { name: 'Competition', href: '/competition', icon: Trophy },
  { name: 'Stats', href: '/stats', icon: History },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const toggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    sounds.setEnabled(newState);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card mx-4 mt-4 px-6 py-3 border-none rounded-2xl shadow-2xl">
      <div className="flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tighter">
          <Binary className="text-primary w-6 h-6" />
          <span>TANGTOC <span className="text-primary">BINARY</span></span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 transition-colors duration-200 ${
                  isActive ? 'text-primary' : 'text-gray-400 hover:text-white'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span className="font-medium">{item.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute -bottom-[21px] left-0 right-0 h-0.5 bg-primary"
                  />
                )}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleSound}
            className={`p-2 rounded-full transition-colors ${soundEnabled ? 'text-primary hover:bg-primary/10' : 'text-gray-500 hover:bg-white/10'}`}
            title={soundEnabled ? 'Disable Sound' : 'Enable Sound'}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>

          <button className="md:hidden text-white" onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-full left-0 right-0 mt-2 glass-card p-4 space-y-4 shadow-2xl"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 p-3 rounded-lg ${
                  pathname === item.href ? 'bg-primary/20 text-primary' : 'text-gray-400'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-semibold">{item.name}</span>
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
