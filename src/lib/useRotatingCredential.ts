import { useEffect, useRef, useState } from 'react';

interface RotatingCredential {
  hash: string;
  pin: string;
  remainingMs: number;
  rotationMs: number;
}

function seededHash(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) | 0;
  }
  return Math.abs(h).toString(36).toUpperCase();
}

function genPin(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 37 + seed.charCodeAt(i)) | 0;
  }
  const num = Math.abs(h) % 10000;
  return num.toString().padStart(4, '0');
}

export function useRotatingCredential(rotationMs: number, onRotate?: () => void): RotatingCredential {
  const [state, setState] = useState<RotatingCredential>(() => {
    const seed = `CS402-${Math.floor(Date.now() / rotationMs)}`;
    return {
      hash: seededHash(seed),
      pin: genPin(seed),
      remainingMs: rotationMs,
      rotationMs,
    };
  });

  const onRotateRef = useRef(onRotate);
  onRotateRef.current = onRotate;

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const cycleIndex = Math.floor(now / rotationMs);
      const remaining = rotationMs - (now % rotationMs);
      const seed = `CS402-${cycleIndex}`;

      setState((prev) => {
        const newHash = seededHash(seed);
        const newPin = genPin(seed);
        if (newHash !== prev.hash) {
          onRotateRef.current?.();
          return { hash: newHash, pin: newPin, remainingMs: remaining, rotationMs };
        }
        return { ...prev, remainingMs: remaining, rotationMs };
      });
    };

    tick();
    const interval = setInterval(tick, 100);
    return () => clearInterval(interval);
  }, [rotationMs]);

  return state;
}
