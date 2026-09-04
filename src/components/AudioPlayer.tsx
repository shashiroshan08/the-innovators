import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2 } from 'lucide-react';

interface AudioPlayerProps {
  transcript: string;
  studentName: string;
}

export function AudioPlayer({ transcript, studentName }: AudioPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const rafRef = useRef(0);
  const startRef = useRef(0);
  const barsRef = useRef<HTMLDivElement>(null);

  const DURATION = 12;

  useEffect(() => {
    if (!playing) return;
    startRef.current = performance.now() - progress * 1000;
    const tick = (now: number) => {
      const elapsed = (now - startRef.current) / 1000;
      if (elapsed >= DURATION) {
        setProgress(0);
        setPlaying(false);
        return;
      }
      setProgress(elapsed);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!barsRef.current) return;
    const bars = barsRef.current.children;
    let raf = 0;
    const animate = () => {
      for (let i = 0; i < bars.length; i++) {
        const el = bars[i] as HTMLElement;
        if (playing) {
          const h = 4 + Math.abs(Math.sin(Date.now() / 200 + i * 0.7)) * 24 + Math.random() * 6;
          el.style.height = `${h}px`;
        } else {
          el.style.height = '4px';
        }
      }
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const pct = (progress / DURATION) * 100;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setPlaying((p) => !p)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1e3a8a] text-white transition-transform hover:scale-105 active:scale-95"
        >
          {playing ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
        </button>
        <div className="flex-1">
          <div ref={barsRef} className="flex h-10 items-center gap-0.5">
            {Array.from({ length: 32 }).map((_, i) => (
              <div
                key={i}
                className="flex-1 rounded-full bg-[#1e3a8a]/70 transition-[height] duration-75"
                style={{ height: '4px' }}
              />
            ))}
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-[#1e3a8a] transition-[width] duration-100"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs font-medium text-slate-500">
          <Volume2 className="h-3.5 w-3.5" />
          <span className="font-mono">{Math.floor(progress)}s / {DURATION}s</span>
        </div>
      </div>
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs font-semibold text-slate-500">AI Voice Transcript</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          {transcript || `Hello, this is the automated academic alert. Your ward, ${studentName}, was absent today. A detailed summary has been sent to your registered number.`}
        </p>
      </div>
    </div>
  );
}
