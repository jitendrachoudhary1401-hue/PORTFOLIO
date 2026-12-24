import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, MapPin } from 'lucide-react';

const MIN_LOGO_REVEAL_MS = 1500;
const ASSET_TIMEOUT_MS = 3500;

export const ENTRY_STAGES = {
  LOGO_REVEAL: 'LOGO_REVEAL',
  LOGO_SPLIT: 'LOGO_SPLIT',
  WELCOME_STATIC: 'WELCOME_STATIC',
  PORTFOLIO_ENTER: 'PORTFOLIO_ENTER',
  COMPLETE: 'COMPLETE',
};

/**
 * 4-Stage Interactive Cinematic Entry Experience:
 * 1. LOGO_REVEAL    — Central JC logo reveal on deep black/navy (min 1500ms + assets ready).
 * 2. LOGO_SPLIT     — Seamless full-screen clip-path curtains part left & right with a single cyan seam beam.
 * 3. WELCOME_STATIC — Static welcome screen with supplied cutout portrait, info & "EXPLORE PORTFOLIO" CTA.
 * 4. PORTFOLIO_ENTER — Triggered ONLY by clicking "EXPLORE PORTFOLIO" -> smooth exit into homepage.
 */
export default function IntroLoader({
  logoSrc = '/images/jc-logo.jpg',
  photoSrc = '/images/profile-cutout.webp',
  name = 'Jitendra Choudhary',
  title = 'Backend & Full-Stack Developer · AI/ML Engineering',
  bio = '',
  location = 'Navi Mumbai, India',
  dataReady = true,
  onComplete,
}) {
  const [stage, setStage] = useState(ENTRY_STAGES.LOGO_REVEAL);
  const [minElapsed, setMinElapsed] = useState(false);
  const [assetsReady, setAssetsReady] = useState(false);

  const rootRef = useRef(null);
  const progressBarRef = useRef(null);
  const progressPctRef = useRef(null);
  const progressWrapRef = useRef(null);
  const leftCurtainRef = useRef(null);
  const rightCurtainRef = useRef(null);
  const logoLeftRef = useRef(null);
  const logoRightRef = useRef(null);
  const seamBeamRef = useRef(null);
  const welcomeCardRef = useRef(null);
  const splitTriggeredRef = useRef(false);
  const enterTriggeredRef = useRef(false);

  // Lock page scroll while entry overlay is active
  useEffect(() => {
    if (stage === ENTRY_STAGES.COMPLETE) {
      document.body.style.overflow = '';
      return undefined;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [stage]);

  // Condition 1: Minimum 1500ms (1.5s) duration for Stage 1 (LOGO_REVEAL)
  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setMinElapsed(true);
    }, MIN_LOGO_REVEAL_MS);
    return () => window.clearTimeout(timerId);
  }, []);

  // Condition 2: Preload JC logo, portrait photograph & portfolio data readiness
  useEffect(() => {
    if (!dataReady) return undefined;
    let active = true;

    const preload = (src) =>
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
            new Promise((resolve) => window.setTimeout(resolve, 700)),
          ])
        : Promise.resolve();

    const safetyCap = new Promise((resolve) => window.setTimeout(resolve, ASSET_TIMEOUT_MS));

    Promise.race([
      Promise.all([preload(logoSrc), preload(photoSrc), fontsReady]),
      safetyCap,
    ]).then(() => {
      if (active) setAssetsReady(true);
    });

    return () => {
      active = false;
    };
  }, [dataReady, logoSrc, photoSrc]);

  // Stage 1 Animation: Both clipped halves animate identically (zero remount jump on split!)
  useEffect(() => {
    if (stage !== ENTRY_STAGES.LOGO_REVEAL) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      if (progressBarRef.current) progressBarRef.current.style.transform = 'scaleX(1)';
      if (progressPctRef.current) progressPctRef.current.textContent = '100%';
      return undefined;
    }

    const counter = { val: 0 };
    const ctx = gsap.context(() => {
      gsap.fromTo(
        [logoLeftRef.current, logoRightRef.current],
        { scale: 0.86, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.95,
          ease: 'power3.out',
        }
      );

      gsap.fromTo(
        progressBarRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.45,
          ease: 'power1.inOut',
        }
      );

      gsap.to(counter, {
        val: 100,
        duration: 1.45,
        ease: 'power1.inOut',
        onUpdate: () => {
          if (progressPctRef.current) {
            progressPctRef.current.textContent = `${Math.round(counter.val)}%`;
          }
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [stage]);

  // Advance LOGO_REVEAL -> LOGO_SPLIT once BOTH >= 1500ms AND assetsReady are true
  useEffect(() => {
    if (
      stage !== ENTRY_STAGES.LOGO_REVEAL ||
      !minElapsed ||
      !assetsReady ||
      splitTriggeredRef.current
    ) {
      return undefined;
    }
    splitTriggeredRef.current = true;
    setStage(ENTRY_STAGES.LOGO_SPLIT);
    return undefined;
  }, [stage, minElapsed, assetsReady]);

  // Stage 2 Animation: Seamless clip-path curtains slide left (-52%) & right (+52%)
  useEffect(() => {
    if (stage !== ENTRY_STAGES.LOGO_SPLIT) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setStage(ENTRY_STAGES.WELCOME_STATIC);
      return undefined;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setStage(ENTRY_STAGES.WELCOME_STATIC);
        },
      });

      // Fade out bottom progress bar, ignite single clean seam beam, then part curtains
      tl.to(progressWrapRef.current, {
        opacity: 0,
        duration: 0.18,
        ease: 'power1.out',
      })
        .fromTo(
          seamBeamRef.current,
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 0.95, duration: 0.24, ease: 'power2.out' },
          '<'
        )
        .to(
          seamBeamRef.current,
          { opacity: 0, duration: 0.35, ease: 'power1.out' }
        )
        .to(
          leftCurtainRef.current,
          {
            xPercent: -52,
            duration: 0.9,
            ease: 'power4.inOut',
          },
          '<'
        )
        .to(
          rightCurtainRef.current,
          {
            xPercent: 52,
            duration: 0.9,
            ease: 'power4.inOut',
          },
          '<'
        )
        .fromTo(
          welcomeCardRef.current,
          { scale: 0.96, opacity: 0.5 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
          '-=0.65'
        );
    }, rootRef);

    return () => ctx.revert();
  }, [stage]);

  // Stage 4 Handler: Triggered ONLY on explicit click of "EXPLORE PORTFOLIO"
  const handleExploreClick = () => {
    if (stage !== ENTRY_STAGES.WELCOME_STATIC || enterTriggeredRef.current) return;
    enterTriggeredRef.current = true;
    setStage(ENTRY_STAGES.PORTFOLIO_ENTER);

    const finishEntry = () => {
      document.body.style.overflow = '';
      setStage(ENTRY_STAGES.COMPLETE);
      onComplete?.();
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !rootRef.current) {
      finishEntry();
      return;
    }

    const tl = gsap.timeline({ onComplete: finishEntry });
    tl.to(welcomeCardRef.current, {
      y: -22,
      scale: 0.97,
      opacity: 0,
      duration: 0.34,
      ease: 'power2.in',
    }).to(
      rootRef.current,
      {
        yPercent: -100,
        duration: 0.58,
        ease: 'power4.inOut',
      },
      '-=0.14'
    );
  };

  if (stage === ENTRY_STAGES.COMPLETE) return null;

  const showCurtains =
    stage === ENTRY_STAGES.LOGO_REVEAL || stage === ENTRY_STAGES.LOGO_SPLIT;

  return (
    <div
      ref={rootRef}
      id="intro-loader"
      data-stage={stage}
      role="dialog"
      aria-modal="true"
      aria-label={`Welcome to ${name}'s Portfolio`}
      className="fixed inset-0 z-[100] overflow-hidden bg-[#020612] text-slate-100"
    >
      {/* STAGE 3 & 4 UNDERLAY: Static Welcome Screen */}
      <div className="relative flex h-full w-full items-center justify-center bg-[#040711] px-4 py-8 sm:px-8">
        <div aria-hidden="true" className="editorial-grid pointer-events-none absolute inset-0 opacity-60" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(59,130,246,0.14),transparent_55%),radial-gradient(circle_at_75%_75%,rgba(34,211,238,0.11),transparent_55%)]"
        />

        <div
          ref={welcomeCardRef}
          data-welcome-screen
          className="relative z-10 w-full max-w-4xl rounded-2xl border border-cyan-400/20 bg-[#080f20]/90 p-6 shadow-[0_24px_70px_-20px_rgba(37,99,235,0.45)] backdrop-blur-xl sm:p-10"
        >
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
            {/* Left: Supplied Transparent Portrait */}
            <div className="flex justify-center md:col-span-5">
              <div className="w-56 overflow-hidden rounded-2xl border border-cyan-400/25 bg-gradient-to-b from-[#0a152e] via-[#070f23] to-[#040711] p-2 sm:w-64">
                <div className="aspect-[4/5] w-full overflow-hidden rounded-xl">
                  <img
                    src={encodeURI(photoSrc)}
                    alt={name}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            </div>

            {/* Right: Static Identity Info & EXPLORE PORTFOLIO Button */}
            <div className="space-y-5 text-center md:col-span-7 md:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-cyan-300">
                <span>{location}</span>
              </div>

              <div className="space-y-2">
                <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                  {name}
                </h1>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-sky-400 sm:text-sm">
                  {title}
                </p>
              </div>

              {bio && (
                <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  {bio}
                </p>
              )}

              <div className="flex flex-col items-center gap-3 pt-2 sm:flex-row md:items-center">
                <button
                  type="button"
                  data-explore-btn
                  onClick={handleExploreClick}
                  disabled={stage !== ENTRY_STAGES.WELCOME_STATIC}
                  className="group inline-flex items-center gap-2.5 rounded-xl border border-cyan-300/40 bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.16em] text-white shadow-[0_14px_34px_-10px_rgba(34,211,238,0.6)] transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-500 hover:to-cyan-400 hover:shadow-[0_18px_42px_-10px_rgba(34,211,238,0.75)] active:translate-y-0 disabled:cursor-default disabled:opacity-70"
                >
                  <span>EXPLORE PORTFOLIO</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>

                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Click to enter portfolio</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STAGE 1 & 2 PERSISTENT FULL-SCREEN CLIP-PATH CURTAINS (zero remount flash, 0.5px subpixel overlap) */}
      {showCurtains && (
        <div className="pointer-events-auto absolute inset-0 z-20 overflow-hidden">
          {/* Left Curtain: full-viewport layer clipped to left 50% + 0.5px overlap */}
          <div
            ref={leftCurtainRef}
            data-logo-split-left
            style={{
              clipPath: 'inset(0 calc(50% - 0.5px) 0 0)',
              backfaceVisibility: 'hidden',
            }}
            className="absolute inset-0 flex items-center justify-center bg-[#020612] will-change-transform"
          >
            <div
              ref={logoLeftRef}
              data-intro-logo
              className="w-[min(86vw,540px)] overflow-hidden rounded-2xl px-4 sm:px-0"
            >
              <img
                src={encodeURI(logoSrc)}
                alt={`${name} JC logo`}
                className="block aspect-[1024/682] w-full rounded-2xl object-contain"
              />
            </div>
          </div>

          {/* Right Curtain: identical full-viewport layer clipped to right 50% + 0.5px overlap */}
          <div
            ref={rightCurtainRef}
            data-logo-split-right
            style={{
              clipPath: 'inset(0 0 0 calc(50% - 0.5px))',
              backfaceVisibility: 'hidden',
            }}
            className="absolute inset-0 flex items-center justify-center bg-[#020612] will-change-transform"
          >
            <div
              ref={logoRightRef}
              aria-hidden="true"
              className="w-[min(86vw,540px)] overflow-hidden rounded-2xl px-4 sm:px-0"
            >
              <img
                src={encodeURI(logoSrc)}
                alt=""
                className="block aspect-[1024/682] w-full rounded-2xl object-contain"
              />
            </div>
          </div>

          {/* Single Clean Electric-Cyan Seam Beam */}
          <div
            ref={seamBeamRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-cyan-300 to-transparent opacity-0 shadow-[0_0_20px_2px_rgba(34,211,238,0.65)]"
          />

          {/* 1.5s Progress Track */}
          <div
            ref={progressWrapRef}
            className="pointer-events-none absolute bottom-8 left-1/2 w-[min(86vw,420px)] -translate-x-1/2 space-y-2"
          >
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-slate-400">
              <span>Loading Experience</span>
              <span ref={progressPctRef} className="font-semibold text-cyan-300">
                0%
              </span>
            </div>
            <div className="h-[2.5px] w-full overflow-hidden rounded-full bg-slate-800">
              <div
                ref={progressBarRef}
                className="h-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-300"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
