import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowRight,
  Download,
  Github,
  Linkedin,
  MapPin,
  Terminal,
} from 'lucide-react';
import ParticlePortrait from './ParticlePortrait';
import {
  handleMagneticLeave,
  handleMagneticMove,
  handleSpotlightLeave,
  handleSpotlightMove,
} from '../utils/spotlight';

gsap.registerPlugin(ScrollTrigger);

const FOCUS_AREAS = [
  'FastAPI & Flask REST APIs',
  'PostgreSQL & PostGIS Spatial Data',
  'Gemini AI, OCR & Scikit-Learn ML',
  'React & Next.js Full-Stack Systems',
];

function AnimatedStatValue({ value, ready }) {
  const isNumeric = /^\d+$/.test(String(value).trim());
  const target = isNumeric ? Number(value) : 0;

  const [display, setDisplay] = useState(() => {
    if (!isNumeric) return value;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return value;
    }
    return 0;
  });

  useEffect(() => {
    if (!ready) return undefined;
    if (!isNumeric) {
      setDisplay(value);
      return undefined;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target);
      return undefined;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 900;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isNumeric, target, value, ready]);

  return <>{display}</>;
}

export default function Hero({ personal, profile, stats, resume, socials, ready = false }) {
  const [focusIdx, setFocusIdx] = useState(0);
  const heroRef = useRef(null);
  const scriptStrokeRef = useRef(null);
  const resumeHref = encodeURI(resume?.fileUrl || '/images/Jitendra Choudhary - Resume.pdf');

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      setFocusIdx((prev) => (prev + 1) % FOCUS_AREAS.length);
    }, 2700);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!ready || !heroRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // 1. Staggered Hero Typography & Metadata Entrance
      tl.fromTo(
        '.hero-stagger',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.085,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );

      // 2. Portrait Masking Transition (vertical iris/curtain reveal + subtle scale settle)
      tl.fromTo(
        '[data-hero-portrait-mask]',
        { clipPath: 'inset(100% 0% 0% 0% round 14px)', scale: 1.09 },
        {
          clipPath: 'inset(0% 0% 0% 0% round 14px)',
          scale: 1,
          duration: 0.95,
          ease: 'power3.out',
          clearProps: 'clipPath,transform',
        },
        '-=0.55'
      );

      // 3. Handwritten Script Draw-On (Clip-path write reveal + SVG stroke draw)
      tl.fromTo(
        '[data-hero-script-text]',
        { clipPath: 'inset(0 100% 0 0)', opacity: 0.85 },
        {
          clipPath: 'inset(0 0% 0 0)',
          opacity: 1,
          duration: 1.15,
          ease: 'power2.inOut',
          clearProps: 'clipPath,opacity',
        },
        '-=0.65'
      );

      if (scriptStrokeRef.current) {
        const len = scriptStrokeRef.current.getTotalLength();
        tl.fromTo(
          scriptStrokeRef.current,
          { strokeDasharray: len, strokeDashoffset: len },
          {
            strokeDashoffset: 0,
            duration: 1.05,
            ease: 'power2.inOut',
          },
          '-=0.95'
        );
      }

      // 4. Scroll-Linked Layered Depth on Exit from Hero (reverses cleanly when scrolling back up)
      gsap.to('[data-hero-copy]', {
        y: -32,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.9,
        },
      });

      gsap.to('[data-hero-portrait-wrap]', {
        y: 38,
        scale: 0.96,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.9,
        },
      });
    }, heroRef);

    return () => ctx.revert();
  }, [ready]);

  return (
    <section
      id="top"
      ref={heroRef}
      style={{ borderColor: 'var(--border-subtle)' }}
      className="overflow-hidden border-b py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left: Hero Editorial Identity & Script Draw-On */}
          <div data-hero-copy className="space-y-6 will-change-transform lg:col-span-7">
            <div className="hero-stagger flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-600/25 bg-blue-600/10 px-3 py-1 font-mono text-xs font-medium text-blue-700 dark:border-cyan-400/25 dark:bg-cyan-400/10 dark:text-cyan-300">
                <Terminal className="h-3.5 w-3.5" />
                <span>{personal.role}</span>
              </div>

              <div className="editorial-inset inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-xs">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-500 dark:bg-cyan-400" />
                <span key={focusIdx} className="animate-ticker inline-block font-medium text-blue-700 dark:text-cyan-300">
                  {FOCUS_AREAS[focusIdx]}
                </span>
              </div>
            </div>

            <div className="hero-stagger space-y-3">
              {/* Script-Style Handwritten Draw-On Accent */}
              <div className="relative inline-block pb-2">
                <span
                  data-hero-script-text
                  className="inline-block font-script text-3xl font-bold tracking-wide text-blue-700 dark:text-cyan-300 sm:text-4xl"
                >
                  Crafting clean architecture &amp; reliable systems
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 380 14"
                  fill="none"
                  className="pointer-events-none absolute -bottom-0.5 left-0 h-3 w-full max-w-[340px]"
                  preserveAspectRatio="none"
                >
                  <path
                    ref={scriptStrokeRef}
                    d="M2 10 Q 98 2, 195 8 T 376 5"
                    stroke="var(--accent-cyan)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <h1 className="font-display text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-6xl lg:text-[4rem] lg:leading-[1.03]">
                <span className="block">{personal.name || 'Jitendra Choudhary'}</span>
                <span className="mt-2 block text-2xl font-semibold sm:text-3xl lg:text-[2rem]">
                  <span className="gradient-text-animated">
                    {personal.characterClass || 'Backend & Full-Stack Developer'}
                  </span>
                  <span className="cursor-blink ml-1 inline-block font-mono text-blue-600 dark:text-cyan-400">
                    _
                  </span>
                </span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-700 dark:text-slate-300 sm:text-lg">
                {personal.heroIntro}
              </p>
            </div>

            {/* Specialization & Availability Panels */}
            <div className="hero-stagger grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="editorial-panel rounded-xl px-4 py-3">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Specialization
                </div>
                <div className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  {personal.specialization || 'AI/ML Engineering'}
                </div>
              </div>
              <div className="editorial-panel rounded-xl px-4 py-3">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Availability
                </div>
                <div className="mt-1 flex items-center gap-2 font-display text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                  <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-500 dark:bg-emerald-400" />
                  <span>{personal.availability}</span>
                </div>
              </div>
            </div>

            {/* Magnetic Action Buttons */}
            <div className="hero-stagger flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#projects"
                onMouseMove={handleMagneticMove}
                onMouseLeave={handleMagneticLeave}
                className="btn-shimmer group inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white shadow-[0_12px_28px_-8px_rgba(37,99,235,0.55)] transition-all duration-200 hover:bg-blue-500 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
              >
                <span>View Projects</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </a>

              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                onMouseMove={handleMagneticMove}
                onMouseLeave={handleMagneticLeave}
                className="editorial-panel inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-slate-800 transition-all duration-200 hover:text-blue-700 dark:text-slate-100 dark:hover:text-cyan-300"
              >
                <Download className="h-4 w-4 text-blue-600 dark:text-cyan-400" />
                <span>Download Resume</span>
              </a>

              <div className="flex items-center gap-2 pl-1">
                {socials?.github && (
                  <a
                    href={socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub Profile"
                    onMouseMove={handleMagneticMove}
                    onMouseLeave={handleMagneticLeave}
                    className="editorial-panel inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition-all duration-200 hover:text-blue-700 dark:text-slate-300 dark:hover:text-cyan-300"
                  >
                    <Github className="h-4 w-4" />
                  </a>
                )}
                {socials?.linkedin && (
                  <a
                    href={socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn Profile"
                    onMouseMove={handleMagneticMove}
                    onMouseLeave={handleMagneticLeave}
                    className="editorial-panel inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition-all duration-200 hover:text-blue-700 dark:text-slate-300 dark:hover:text-cyan-300"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Preserved Stats Strip */}
            <div
              style={{ borderColor: 'var(--border-subtle)' }}
              className="hero-stagger grid grid-cols-1 gap-3 border-t pt-6 sm:grid-cols-3"
            >
              {(stats || []).map((item) => (
                <div
                  key={item.label}
                  onMouseMove={handleSpotlightMove}
                  onMouseLeave={handleSpotlightLeave}
                  className="editorial-panel spotlight-card rounded-xl p-3.5"
                >
                  <div className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                    <AnimatedStatValue value={item.value} ready={ready} />
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-semibold text-blue-700 dark:text-cyan-300">
                    {item.label}
                  </div>
                  {item.detail && (
                    <div className="mt-1 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                      {item.detail}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right: Supplied Cutout Portrait Frame with Mask Reveal + Scroll Depth */}
          <div data-hero-portrait-wrap className="hero-stagger relative will-change-transform lg:col-span-5">
            <div
              onMouseMove={handleSpotlightMove}
              onMouseLeave={handleSpotlightLeave}
              className="spotlight-card animate-portrait-glow relative mx-auto max-w-sm overflow-hidden rounded-2xl p-[1px]"
            >
              <div
                aria-hidden="true"
                className="animate-spin-slow pointer-events-none absolute -inset-24 bg-[conic-gradient(from_0deg,transparent_0_245deg,rgba(34,211,238,0.55)_310deg,rgba(59,130,246,0.7)_360deg)]"
              />

              <div className="editorial-panel editorial-frame relative rounded-2xl p-3.5">
                <div
                  data-hero-portrait-mask
                  className="overflow-hidden rounded-xl border border-blue-600/20 dark:border-cyan-400/20"
                >
                  <ParticlePortrait
                    src={profile?.photoUrl || '/images/profile-cutout.webp'}
                    alt={`${personal.name} portrait`}
                    className="aspect-[4/5] w-full rounded-xl"
                  />
                </div>

                <div className="mt-3 flex items-center justify-between px-0.5 font-mono text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {personal.name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400">
                    <MapPin className="h-3 w-3 text-blue-600 dark:text-cyan-400" />
                    {personal.location || 'Navi Mumbai, India'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Cue */}
        <div className="mt-12 hidden justify-center lg:flex">
          <a
            href="#about"
            className="editorial-panel inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-[11px] font-medium text-slate-700 transition-colors hover:text-blue-700 dark:text-slate-300 dark:hover:text-cyan-300"
          >
            <span>Scroll to explore</span>
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-blue-600 dark:text-cyan-400" />
          </a>
        </div>
      </div>
    </section>
  );
}
