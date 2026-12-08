import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useTheme } from '../context/ThemeContext';

const SESSION_KEY = 'jitendra_intro_seen_v1';

function shouldSkipIntro() {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Phase 4 Configurable Loading Screen Scaffold
 * - Plays once per browser session (sessionStorage) and bypasses on prefers-reduced-motion.
 * - Accepts external asset slots (logoSrc, photoSrc, name, title) so the user's supplied
 *   logo, photograph, and final visual animation reference can be plugged directly into
 *   the GSAP timeline without altering page architecture.
 */
export default function IntroLoader({
  logoSrc = null,
  photoSrc = '/images/profile-cutout.png',
  name = 'Jitendra Choudhary',
  title = 'Backend & Full-Stack Developer',
  onComplete,
}) {
  const { theme } = useTheme();
  const rootRef = useRef(null);
  const [done, setDone] = useState(shouldSkipIntro);

  const finishIntro = () => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    setDone(true);
    onComplete?.();
  };

  useEffect(() => {
    if (done) {
      onComplete?.();
      return undefined;
    }

    const root = rootRef.current;
    if (!root) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => finishIntro(),
      });

      // Baseline restrained reveal timeline — ready to replace with supplied animation reference
      tl.fromTo(
        '[data-intro-slot="frame"]',
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.38, ease: 'power3.out' }
      )
        .fromTo(
          '[data-intro-slot="identity"]',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' },
          '-=0.18'
        )
        .to(root, {
          opacity: 0,
          duration: 0.3,
          delay: 0.28,
          ease: 'power2.inOut',
        });
    }, rootRef);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  if (done) return null;

  const isDark = theme === 'dark';

  const handleSkip = () => {
    gsap.killTweensOf(rootRef.current);
    finishIntro();
  };

  return (
    <div
      ref={rootRef}
      role="status"
      aria-label="Loading portfolio"
      className={`fixed inset-0 z-[100] flex items-center justify-center px-6 ${
        isDark ? 'bg-[#040711] text-slate-100' : 'bg-[#f4f7fb] text-slate-900'
      }`}
    >
      <div
        data-intro-slot="frame"
        className="editorial-panel editorial-frame flex w-full max-w-md flex-col items-center rounded-2xl p-7 text-center sm:p-8"
      >
        {/* Central Supplied Logo Slot (renders actual logoSrc when supplied; avoids invented brand logo) */}
        <div
          data-intro-slot="logo"
          className="mb-5 flex items-center justify-center gap-4"
        >
          {logoSrc ? (
            <img
              src={encodeURI(logoSrc)}
              alt="Brand logo"
              className="h-14 w-auto object-contain"
            />
          ) : null}

          {photoSrc ? (
            <div className="h-44 w-36 overflow-hidden rounded-2xl border border-blue-600/25 bg-gradient-to-b from-slate-100 via-blue-50/70 to-slate-200/80 shadow-md dark:border-cyan-400/25 dark:from-[#0a152e] dark:via-[#070f23] dark:to-[#040711]">
              <img
                src={encodeURI(photoSrc)}
                alt={name}
                className="h-full w-full object-cover object-top"
              />
            </div>
          ) : null}
        </div>

        {/* Name & Title Slot */}
        <div data-intro-slot="identity" className="space-y-1.5">
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            {name}
          </h2>
          <p className="font-mono text-xs font-medium tracking-wide text-blue-700 dark:text-cyan-300">
            {title}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="mt-6 rounded-lg border border-blue-600/25 px-3 py-1 font-mono text-[11px] font-medium text-slate-600 transition-colors hover:border-blue-600 hover:text-blue-700 dark:border-cyan-400/25 dark:text-slate-400 dark:hover:border-cyan-400 dark:hover:text-cyan-300"
        >
          Skip Intro
        </button>
      </div>
    </div>
  );
}
