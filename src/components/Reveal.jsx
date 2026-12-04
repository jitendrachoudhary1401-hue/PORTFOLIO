import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * GSAP + ScrollTrigger GPU-accelerated section/card reveal wrapper.
 * Automatically renders immediately when prefers-reduced-motion is enabled.
 */
export default function Reveal({ children, delay = 0, className = '', immediate = false }) {
  const ref = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !ref.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const el = ref.current;
    const ctx = gsap.context(() => {
      if (immediate) {
        gsap.fromTo(
          el,
          { y: 20, scale: 0.985, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.65,
            delay: delay / 1000,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
        return;
      }

      gsap.fromTo(
        el,
        { y: 24, scale: 0.985, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.65,
          delay: Math.min(delay / 1000, 0.35),
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [delay, immediate]);

  return (
    <div ref={ref} className={`will-change-[transform,opacity] ${className}`}>
      {children}
    </div>
  );
}
