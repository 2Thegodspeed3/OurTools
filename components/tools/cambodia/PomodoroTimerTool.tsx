'use client';

import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

type Phase = 'focus' | 'short' | 'long';

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Audio playback optional
  }
}

export default function PomodoroTimerTool() {
  const { toast } = useApp();
  const [focusMins, setFocusMins] = useState(25);
  const [shortMins, setShortMins] = useState(5);
  const [longMins, setLongMins] = useState(15);
  const [phase, setPhase] = useState<Phase>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);

  const durationFor = (p: Phase) =>
    (p === 'focus' ? focusMins : p === 'short' ? shortMins : longMins) * 60;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playChime();
          if (phase === 'focus') {
            setCompleted((c) => c + 1);
            toast('Focus session complete! Take a break.', 'success');
          } else {
            toast('Break complete! Ready to focus.', 'info');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, phase, toast]);

  const switchPhase = (next: Phase) => {
    setRunning(false);
    setPhase(next);
    setSecondsLeft(durationFor(next));
  };

  const reset = () => {
    setRunning(false);
    setSecondsLeft(durationFor(phase));
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const total = Math.max(1, durationFor(phase));
  const progress = ((total - secondsLeft) / total) * 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-center gap-2">
        {(
          [
            ['focus', 'Focus'],
            ['short', 'Short break'],
            ['long', 'Long break'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => switchPhase(id)}
            className={`rounded-lg border px-4 py-2 text-xs font-semibold transition-colors ${
              phase === id
                ? 'border-[#8B5CF6] bg-[#8B5CF6]/20 text-[#F8FAFC]'
                : 'border-white/[0.08] bg-[#12131A] text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mx-auto max-w-md rounded-2xl border border-white/[0.08] bg-[#12131A] p-8 text-center">
        <p className="font-mono text-6xl font-bold tracking-tight text-[#F8FAFC] tabular-nums sm:text-7xl">
          {mm}:{ss}
        </p>
        <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full bg-[#8B5CF6] transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
        <p className="mt-3 text-xs text-[#94A3B8] tabular-nums">
          Completed focus sessions: <strong className="text-[#38BDF8]">{completed}</strong>
        </p>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (secondsLeft === 0) setSecondsLeft(durationFor(phase));
              setRunning((r) => !r);
            }}
            className="ot-btn-primary inline-flex items-center gap-2 px-6 py-2.5"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{running ? 'Pause' : 'Start'}</span>
          </button>
          <button type="button" onClick={reset} className="ot-btn-secondary inline-flex items-center gap-1.5">
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="mx-auto grid max-w-lg grid-cols-3 gap-3">
        <div>
          <label htmlFor="pomo-f" className="mb-1 block text-xs text-[#CBD5E1]">Focus (min)</label>
          <input
            id="pomo-f"
            type="number"
            min="1"
            max="120"
            value={focusMins}
            onChange={(e) => {
              const v = Math.max(1, Math.min(120, Number(e.target.value) || 25));
              setFocusMins(v);
              if (!running && phase === 'focus') setSecondsLeft(v * 60);
            }}
            className="ot-input w-full font-mono tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="pomo-s" className="mb-1 block text-xs text-[#CBD5E1]">Short (min)</label>
          <input
            id="pomo-s"
            type="number"
            min="1"
            max="60"
            value={shortMins}
            onChange={(e) => {
              const v = Math.max(1, Math.min(60, Number(e.target.value) || 5));
              setShortMins(v);
              if (!running && phase === 'short') setSecondsLeft(v * 60);
            }}
            className="ot-input w-full font-mono tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="pomo-l" className="mb-1 block text-xs text-[#CBD5E1]">Long (min)</label>
          <input
            id="pomo-l"
            type="number"
            min="1"
            max="60"
            value={longMins}
            onChange={(e) => {
              const v = Math.max(1, Math.min(60, Number(e.target.value) || 15));
              setLongMins(v);
              if (!running && phase === 'long') setSecondsLeft(v * 60);
            }}
            className="ot-input w-full font-mono tabular-nums"
          />
        </div>
      </div>
    </div>
  );
}
