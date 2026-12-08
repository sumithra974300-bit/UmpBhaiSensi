import {ShieldCheck, Zap} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {GameEdition, PhoneDevice} from '../types/sensitivity';

interface GeneratingLoadingPageProps {
  selectedDevice: PhoneDevice;
  selectedGame: GameEdition;
  onComplete: () => void;
}

const LOADING_DURATION_MS = 3000;

function getStageLabel(percent: number): string {
  if (percent < 35) {
    return 'Analyzing display & touch response...';
  }
  if (percent < 70) {
    return 'Calibrating 0–200 sensitivity scale...';
  }
  if (percent < 100) {
    return 'Optimizing DPI & fire button size...';
  }
  return 'Sensitivity ready! Opening results...';
}

export function GeneratingLoadingPage({
  selectedDevice,
  selectedGame,
  onComplete,
}: GeneratingLoadingPageProps) {
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let rafId = 0;
    let doneTimeoutId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / LOADING_DURATION_MS);
      const nextPercent = Math.min(100, Math.round(ratio * 100));
      setProgress(nextPercent);

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        doneTimeoutId = window.setTimeout(() => {
          onCompleteRef.current();
        }, 120);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(doneTimeoutId);
    };
  }, []);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - progress / 100);

  return (
    <div className="w-full max-w-[460px] mx-auto px-4 py-5 sm:py-8">
      <div className="ump-glass-card rounded-[28px] p-6 sm:p-8 space-y-6 text-center">
        {/* Selected Device Pill Summary */}
        <div className="ump-glass-field rounded-xl px-3.5 py-2 text-xs text-slate-200 inline-flex items-center justify-center gap-1.5 flex-wrap mx-auto">
          <span className="font-semibold text-purple-300">{selectedDevice.brand}</span>
          <span className="text-slate-500">·</span>
          <span className="font-semibold text-white">{selectedDevice.model}</span>
          <span className="text-slate-500">·</span>
          <span className="text-slate-300">{selectedGame}</span>
        </div>

        {/* Circular Download-Style Percentage Ring */}
        <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
          <svg viewBox="0 0 128 128" className="w-full h-full -rotate-90" aria-hidden="true">
            <defs>
              <linearGradient id="ump-load-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7c3aed" />
                <stop offset="50%" stopColor="#9333ea" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="rgba(255, 255, 255, 0.1)"
              strokeWidth="10"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="url(#ump-load-grad)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-3xl font-extrabold text-white tabular-nums leading-none">
              {progress}%
            </span>
            <span className="text-[11px] font-semibold text-purple-300 mt-1 tracking-wide uppercase">
              {progress >= 100 ? 'Complete' : 'Loading'}
            </span>
          </div>
        </div>

        {/* Status Title & Description */}
        <div className="space-y-1.5">
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center justify-center gap-2">
            <Zap className="w-5 h-5 text-purple-400 fill-purple-400 shrink-0" />
            <span>{progress >= 100 ? 'Sensitivity Ready!' : 'Generating Best Sensi'}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">{getStageLabel(progress)}</p>
        </div>

        {/* Horizontal Download Progress Bar */}
        <div className="space-y-2">
          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Generating sensitivity progress"
            className="w-full h-3 rounded-full bg-white/10 overflow-hidden border border-white/10"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] via-[#9333ea] to-[#3b82f6]"
              style={{width: `${progress}%`}}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
            <span>0%</span>
            <span className="text-purple-200 font-semibold">{progress}% Complete</span>
            <span>100%</span>
          </div>
        </div>

        {/* Safety Footer */}
        <footer className="pt-1 flex items-center justify-center gap-2 text-xs sm:text-[13px] text-slate-200/90">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="whitespace-nowrap">100% Safe &amp; Trusted</span>
          <span className="text-slate-500" aria-hidden="true">
            |
          </span>
          <span className="whitespace-nowrap">Optimized for Free Fire</span>
        </footer>
      </div>
    </div>
  );
}
