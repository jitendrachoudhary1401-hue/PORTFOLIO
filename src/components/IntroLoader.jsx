import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * Fast, non-blocking IntroLoader (<= 1.0s total duration).
 * - Immediately skipped when `prefers-reduced-motion: reduce` is enabled.
 * - Uses `pointer-events-none` during fade-out so the homepage stays responsive.
 * - Cleans up GSAP context on unmount.
 */
export default function IntroLoader({
  logoSrc = '/images/jc-logo.jpg',
  name = 'Jitendra Choudhary',
  title = 'Backend & Full-Stack Developer · AI/ML Engineering',
  onComplete,
}) {
  const rootRef = useRef(null);
  const logoRef = useRef(null);
  const textRef = useRef(null);

  const [done, setDone] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (done) {
      onComplete?.();
      return undefined;
    }

    const root = rootRef.current;
    if (!root) {
      setDone(true);
      onComplete?.();
      return undefined;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setDone(true);
          onComplete?.();
        },
      });

      tl.fromTo(
        logoRef.current,
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.34, ease: 'power3.out' }
      )
        .fromTo(
          textRef.current,
          { y: 8, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.24, ease: 'power2.out' },
          '-=0.16'
        )
        .to(
          root,
          { opacity: 0, duration: 0.32, delay: 0.1, ease: 'power2.inOut' }
        );
    }, rootRef);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      id="intro-loader"
      role="status"
      aria-label={`Loading ${name}'s portfolio`}
      className="pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#020612] px-4 text-slate-100"
    >
      <div
        ref={logoRef}
        className="w-[min(78vw,340px)] overflow-hidden rounded-2xl"
      >
        <img
          src={encodeURI(logoSrc)}
          alt={`${name} logo`}
          className="block aspect-[1024/682] w-full object-contain drop-shadow-[0_0_24px_rgba(34,211,238,0.32)]"
        />
      </div>
      <div ref={textRef} className="mt-4 text-center">
        <p className="font-display text-lg font-bold tracking-tight text-white">
          {name}
        </p>
        <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.16em] text-cyan-300">
          {title}
        </p>
      </div>
    </div>
  );
}
