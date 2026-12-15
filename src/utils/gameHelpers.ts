import { useEffect, useRef, useState } from 'react';

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function useGameTimer(totalSeconds: number, onExpire: () => void, active = true) {
  const [timeLeft, setTimeLeft] = useState(totalSeconds);
  // Count only playable time when a board locks input for an animation.
  const elapsedMs = useRef(0);
  const expireRef = useRef(onExpire);
  expireRef.current = onExpire;

  useEffect(() => {
    if (!active) return;
    const start = performance.now();
    const id = window.setInterval(() => {
      const elapsed = (elapsedMs.current + performance.now() - start) / 1000;
      const rem = Math.max(0, totalSeconds - elapsed);
      setTimeLeft(rem);
      if (rem <= 0) {
        window.clearInterval(id);
        expireRef.current();
      }
    }, 100);
    return () => {
      elapsedMs.current += performance.now() - start;
      window.clearInterval(id);
    };
  }, [totalSeconds, active]);

  return timeLeft;
}
