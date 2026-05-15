import { useState, useEffect, useRef, useCallback } from 'react';
import { sounds } from '@/lib/sounds';

export function useMetronome(bpm: number, onTick?: () => void) {
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const interval = (60 / bpm) * 1000;

  const start = useCallback(() => setIsPlaying(true), []);
  const stop = useCallback(() => setIsPlaying(false), []);
  const toggle = useCallback(() => setIsPlaying(prev => !prev), []);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        sounds.playTick();
        if (onTick) onTick();
      }, interval);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, interval, onTick]);

  return { isPlaying, start, stop, toggle };
}
