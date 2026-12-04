import { useEffect, useState } from 'react';
import { Terminal, ShieldCheck } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const BOOT_LINES = [
  'MOUNTING KERNEL // JITENDRA.exe v2.4',
  'LOADING CHARACTER CLASS :: BACKEND & FULL-STACK',
  'SYNCING 7 MISSION MODULES + RPG SKILL TREE...',
  'ENVIRONMENT ONLINE // READY FOR DISCOVERY',
];

export default function BootSequence({ onComplete }) {
  const { theme } = useTheme();
  const [progress, setProgress] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (done) {
      onComplete?.();
      return undefined;
    }

    const start = performance.now();
    const totalMs = 1150;
    let rafId = 0;

    const tick = (now) => {
      const pct = Math.min(((now - start) / totalMs) * 100, 100);
      setProgress(Math.round(pct));
      setStepIdx(Math.min(Math.floor((pct / 100) * BOOT_LINES.length), BOOT_LINES.length - 1));

      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setExiting(true);
        window.setTimeout(() => {
          setDone(true);
          onComplete?.();
        }, 280);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [done, onComplete]);

  if (done) return null;

  const isDark = theme === 'dark';

  const handleSkip = () => {
    setExiting(true);
    window.setTimeout(() => {
      setDone(true);
      onComplete?.();
    }, 150);
  };

  return (
    <div
      role="status"
      aria-label="Loading JITENDRA.exe portfolio"
      className={`fixed inset-0 z-[100] flex items-center justify-center px-4 transition-opacity duration-300 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      } ${isDark ? 'bg-[#050814]/95 text-slate-100' : 'bg-[#f2f6fc]/95 text-slate-900'} backdrop-blur-xl`}
    >
      <div className="hud-panel hud-corners w-full max-w-md rounded-2xl p-6 sm:p-7">
        <div className="flex items-center justify-between border-b border-slate-500/20 pb-3">
          <div className="flex items-center gap-2 font-hud text-xs font-bold tracking-widest text-sky-500 dark:text-sky-400">
            <Terminal className="h-4 w-4" />
            <span>JITENDRA.exe // BOOT</span>
          </div>
          <button
            type="button"
            onClick={handleSkip}
            className="rounded-md border border-slate-500/30 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-600 transition-colors hover:border-blue-500 hover:text-blue-600 dark:text-slate-300 dark:hover:text-sky-300"
          >
            Skip
          </button>
        </div>

        <div className="mt-5 space-y-3">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-slate-600 dark:text-slate-300">{BOOT_LINES[stepIdx]}</span>
            <span className="font-semibold text-blue-600 dark:text-sky-400">{progress}%</span>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              style={{ width: `${progress}%` }}
              className="h-full rounded-full bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-500 transition-[width] duration-75"
            />
          </div>

          <div className="flex items-center gap-2 pt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            <span>
              Mode: {isDark ? 'DEEP SPACE HUD' : 'FUTURE COMMAND CENTER'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
