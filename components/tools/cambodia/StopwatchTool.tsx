'use client';

import { useEffect, useRef, useState } from 'react';
import { Flag, Pause, Play, RotateCcw } from 'lucide-react';

function formatElapsed(ms: number): string {
  const totalCs = Math.floor(ms / 10);
  const cs = String(totalCs % 100).padStart(2, '0');
  const totalSec = Math.floor(totalCs / 100);
  const sec = String(totalSec % 60).padStart(2, '0');
  const min = String(Math.floor(totalSec / 60) % 60).padStart(2, '0');
  const hr = Math.floor(totalSec / 3600);
  return hr > 0 ? `${String(hr).padStart(2, '0')}:${min}:${sec}.${cs}` : `${min}:${sec}.${cs}`;
}

export default function StopwatchTool() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const startRef = useRef<number>(0);

  useEffect(() => {
    if (!running) return;
    startRef.current = performance.now() - elapsed;
    const id = window.setInterval(() => {
      setElapsed(performance.now() - startRef.current);
    }, 30);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const toggle = () => setRunning((r) => !r);

  const reset = () => {
    setRunning(false);
    setElapsed(0);
    setLaps([]);
  };

  const lap = () => {
    setLaps((prev) => [elapsed, ...prev]);
  };

  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-md rounded-2xl border border-white/[0.08] bg-[#12131A] p-8 text-center">
        <p className="font-mono text-5xl font-bold tracking-tight text-[#F8FAFC] tabular-nums sm:text-6xl">
          {formatElapsed(elapsed)}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={toggle} className="ot-btn-primary inline-flex items-center gap-2 px-6 py-2.5">
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start'}</span>
          </button>
          <button type="button" onClick={lap} disabled={elapsed === 0} className="ot-btn-secondary inline-flex items-center gap-1.5">
            <Flag className="h-4 w-4" />
            <span>Lap</span>
          </button>
          <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {laps.length > 0 && (
        <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-white/[0.08] bg-[#12131A]">
          <div className="divide-y divide-white/[0.06] max-h-64 overflow-y-auto">
            {laps.map((time, idx) => {
              const lapNum = laps.length - idx;
              const prev = laps[idx + 1] ?? 0;
              return (
                <div key={`${lapNum}-${time}`} className="flex items-center justify-between px-4 py-2.5 font-mono text-xs tabular-nums">
                  <span className="text-[#94A3B8]">Lap {lapNum}</span>
                  <span className="text-[#38BDF8]">+{formatElapsed(time - prev)}</span>
                  <span className="text-[#F8FAFC]">{formatElapsed(time)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
