import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useTheme } from '../context/ThemeContext';

const MIN_VISIBLE_MS = 3100;
const ASSET_TIMEOUT_MS = 4500;

/**
 * Mandatory Cinematic Intro Loading Screen:
 * - Always runs from its initial state on every page load & full browser refresh (no session/storage skip).
 * - Stays visible until BOTH:
 *     1) Minimum 3000ms have elapsed.
 *     2) Critical homepage data/assets (portfolio JSON + supplied portrait + fonts) are ready.
 * - Integrates supplied portrait (`photoSrc`) and optional `logoSrc` slot (never invents a fake logo).
 * - Respects `prefers-reduced-motion: reduce`.
 */
export default function IntroLoader({
  logoSrc = null,
  photoSrc = '/images/profile-cutout.png',
  name = 'Jitendra Choudhary',
  title = 'Backend & Full-Stack Developer · AI/ML Engineering',
  dataReady = true,
  onComplete,
}) {
  const { theme } = useTheme();
  const rootRef = useRef(null);
  const barRef = useRef(null);
  const pctRef = useRef(null);

  const [minElapsed, setMinElapsed] = useState(false);
  const [assetsReady, setAssetsReady] = useState(false);
  const [done, setDone] = useState(false);
  const exitStartedRef = useRef(false);

  // Condition 1: Strict >= 3000ms minimum timer (resets every full page load/refresh)
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timerId = window.setTimeout(() => {
      setMinElapsed(true);
    }, MIN_VISIBLE_MS);

    return () => {
      window.clearTimeout(timerId);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Condition 2: Preload critical portrait/logo + wait for portfolio data & fonts
  useEffect(() => {
    if (!dataReady) return undefined;
    let active = true;

    const preloadImage = (src) =>
      new Promise((resolve) => {
        if (!src) {
          resolve();
          return;
        }
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = encodeURI(src);
        if (img.complete) resolve();
      });

    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready.catch(() => {}),
            new Promise((resolve) => window.setTimeout(resolve, 1200)),
          ])
        : Promise.resolve();

    const safetyCap = new Promise((resolve) => window.setTimeout(resolve, ASSET_TIMEOUT_MS));

    Promise.race([
      Promise.all([preloadImage(photoSrc), preloadImage(logoSrc), fontsReady]),
      safetyCap,
    ]).then(() => {
      if (active) setAssetsReady(true);
    });

    return () => {
      active = false;
    };
  }, [dataReady, photoSrc, logoSrc]);

  // Entrance Animation: Huge Typography Reveal + Portrait/Logo Reveal + 3s Progress Line
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      if (barRef.current) barRef.current.style.transform = 'scaleX(1)';
      if (pctRef.current) pctRef.current.textContent = '100%';
      return undefined;
    }

    const counter = { val: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      tl.fromTo(
        '[data-intro-word]',
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.14,
          ease: 'power4.out',
        }
      )
        .fromTo(
          '[data-intro-photo]',
          { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08, opacity: 0 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1,
            opacity: 1,
            duration: 1.0,
            ease: 'power3.out',
          },
          '-=0.5'
        )
        .fromTo(
          '[data-intro-meta]',
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.1,
            ease: 'power3.out',
          },
          '-=0.55'
        );

      // Synchronized 3.0s loading meter
      gsap.fromTo(
        barRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 3.0,
          ease: 'power1.inOut',
        }
      );

      gsap.to(counter, {
        val: 100,
        duration: 3.0,
        ease: 'power1.inOut',
        onUpdate: () => {
          if (pctRef.current) {
            pctRef.current.textContent = `${Math.round(counter.val)}%`;
          }
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // Coordinated Exit Curtain once BOTH 3000ms timer AND assets are ready
  useEffect(() => {
    if (!minElapsed || !assetsReady || exitStartedRef.current) return undefined;
    exitStartedRef.current = true;

    const finish = () => {
      document.body.style.overflow = '';
      setDone(true);
      onComplete?.();
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !rootRef.current) {
      finish();
      return undefined;
    }

    const tl = gsap.timeline({ onComplete: finish });
    tl.to('[data-intro-content]', {
      y: -24,
      opacity: 0,
      duration: 0.35,
      ease: 'power2.in',
    }).to(
      rootRef.current,
      {
        yPercent: -100,
        duration: 0.62,
        ease: 'power4.inOut',
      },
      '-=0.12'
    );

    return () => tl.kill();
  }, [minElapsed, assetsReady, onComplete]);

  if (done) return null;

  const isDark = theme === 'dark';
  const nameWords = String(name || 'Jitendra Choudhary').trim().split(/\s+/);

  return (
    <div
      ref={rootRef}
      id="intro-loader"
      role="status"
      aria-live="polite"
      aria-label={`Loading portfolio for ${name}`}
      className={`fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden px-5 py-8 sm:px-10 sm:py-10 ${
        isDark ? 'bg-[#040711] text-slate-100' : 'bg-[#f4f7fb] text-slate-900'
      }`}
    >
      {/* Subtle Blue/Cyan Atmospheric Backdrop */}
      <div aria-hidden="true" className="editorial-grid pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full blur-[120px] ${
          isDark ? 'bg-blue-600/20' : 'bg-blue-500/15'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full blur-[120px] ${
          isDark ? 'bg-cyan-500/16' : 'bg-cyan-500/15'
        }`}
      />

      {/* Top Editorial Status Bar */}
      <div
        data-intro-content
        className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between font-mono text-[11px] uppercase tracking-[0.22em]"
      >
        <span data-intro-meta className="text-blue-700 dark:text-cyan-400">
          Portfolio // Edition {new Date().getFullYear()}
        </span>
        <span data-intro-meta className="text-slate-500 dark:text-slate-400">
          Initializing Experience
        </span>
      </div>

      {/* Center Stage: Huge Staggered Typography + Supplied Portrait / Optional Logo */}
      <div
        data-intro-content
        className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 py-4 lg:grid-cols-12"
      >
        {/* Huge Staggered Name Typography */}
        <div className="space-y-4 lg:col-span-7">
          {logoSrc ? (
            <div data-intro-meta className="mb-3">
              <img
                src={encodeURI(logoSrc)}
                alt={`${name} logo`}
                className="h-12 w-auto object-contain sm:h-14"
              />
            </div>
          ) : null}

          <h1 className="font-display text-5xl font-bold uppercase leading-[0.92] tracking-tighter text-slate-900 dark:text-white sm:text-7xl lg:text-[5.5rem]">
            {nameWords.map((word, idx) => (
              <span key={`${word}-${idx}`} className="block overflow-hidden pb-1">
                <span
                  data-intro-word
                  className={`inline-block ${
                    idx === nameWords.length - 1 ? 'gradient-text-animated' : ''
                  }`}
                >
                  {word}
                </span>
              </span>
            ))}
          </h1>

          <p
            data-intro-meta
            className="max-w-xl font-mono text-xs font-semibold uppercase tracking-[0.18em] text-blue-700 dark:text-cyan-300 sm:text-sm"
          >
            {title}
          </p>
        </div>

        {/* Supplied Photograph Reveal Frame */}
        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <div className="editorial-panel editorial-frame relative w-52 overflow-hidden rounded-2xl p-2.5 sm:w-64">
            <div
              data-intro-photo
              className="aspect-[4/5] w-full overflow-hidden rounded-xl border border-blue-600/20 bg-gradient-to-b from-slate-100 via-blue-50/70 to-slate-200/80 dark:border-cyan-400/25 dark:from-[#0a152e] dark:via-[#070f23] dark:to-[#040711]"
            >
              <img
                src={encodeURI(photoSrc)}
                alt={name}
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3s Progress Bar */}
      <div data-intro-content className="relative z-10 mx-auto w-full max-w-6xl space-y-2.5">
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="text-slate-600 dark:text-slate-400">
            Loading systems, projects &amp; credentials
          </span>
          <span
            ref={pctRef}
            className="font-semibold text-blue-700 dark:text-cyan-300"
          >
            0%
          </span>
        </div>
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800/90">
          <div
            ref={barRef}
            className="h-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-400"
          />
        </div>
      </div>
    </div>
  );
}
