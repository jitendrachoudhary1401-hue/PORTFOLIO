import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowDown,
  ArrowRight,
  Cpu,
  Download,
  Github,
  Linkedin,
  MapPin,
  Shield,
  Sparkles,
  Terminal,
} from 'lucide-react';
import ParticlePortrait from './ParticlePortrait';
import {
  handleMagneticLeave,
  handleMagneticMove,
  handleSpotlightLeave,
  handleSpotlightMove,
} from '../utils/spotlight';

const FOCUS_AREAS = [
  'FastAPI & Flask REST Systems',
  'PostgreSQL & PostGIS Spatial Pipelines',
  'Gemini AI, OCR & Scikit-Learn ML',
  'React 19 & Next.js Command UIs',
];

function AnimatedStatValue({ value }) {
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
  }, [isNumeric, target, value]);

  return <>{display}</>;
}

export default function Hero({ personal, profile, stats, resume, socials, ready = true }) {
  const [focusIdx, setFocusIdx] = useState(0);
  const heroRef = useRef(null);
  const resumeHref = encodeURI(resume?.fileUrl || '/images/Jitendra Choudhary - Resume.pdf');

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      setFocusIdx((prev) => (prev + 1) % FOCUS_AREAS.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!ready || !heroRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.085,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, [ready]);

  return (
    <section
      id="top"
      ref={heroRef}
      style={{ borderColor: 'var(--border-subtle)' }}
      className="border-b py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Character Selection Readout & Staggered Reveal */}
          <div className="space-y-6 lg:col-span-7">
            <div className="hero-stagger flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-lg border border-blue-600/25 bg-blue-600/10 px-3 py-1 font-hud text-[11px] font-bold tracking-widest text-blue-700 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-300">
                <Terminal className="h-3.5 w-3.5" />
                <span>CHARACTER SELECT // {personal.systemId || 'JITENDRA.exe'}</span>
              </div>

              <div className="hud-inset inline-flex items-center gap-2 rounded-lg px-3 py-1 font-mono text-xs">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-500 dark:bg-sky-400" />
                <span key={focusIdx} className="animate-ticker inline-block font-medium text-blue-700 dark:text-sky-300">
                  {FOCUS_AREAS[focusIdx]}
                </span>
              </div>
            </div>

            <div className="hero-stagger space-y-3">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-blue-700 dark:text-sky-400">
                {personal.questTitle || 'THE DEVELOPER QUEST'}
              </p>
              <h1 className="font-hud text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.06]">
                <span className="block">{personal.headline || 'JITENDRA CHOUDHARY'}</span>
                <span className="mt-2 block font-display text-xl font-bold sm:text-2xl lg:text-[1.75rem]">
                  <span className="gradient-text-animated">
                    {personal.characterClass || 'Backend & Full-Stack Developer'}
                  </span>
                  <span className="cursor-blink ml-1 inline-block font-mono text-blue-600 dark:text-sky-400">
                    _
                  </span>
                </span>
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-base">
                {personal.heroIntro}
              </p>
            </div>

            {/* Character-Inspired Info Panels */}
            <div className="hero-stagger grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="hud-panel rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Shield className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
                  <span>Character Class</span>
                </div>
                <div className="mt-1.5 font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  {personal.characterClass || 'Backend & Full-Stack Developer'}
                </div>
              </div>

              <div className="hud-panel rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Cpu className="h-3.5 w-3.5 text-indigo-600 dark:text-violet-400" />
                  <span>Specialization</span>
                </div>
                <div className="mt-1.5 font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  {personal.specialization || 'AI/ML Engineering'}
                </div>
              </div>

              <div className="hud-panel rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Status</span>
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 font-display text-xs font-bold leading-snug text-emerald-700 dark:text-emerald-300">
                  <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-500 dark:bg-emerald-400" />
                  <span>{personal.availability || 'Available for Software Engineering Opportunities'}</span>
                </div>
              </div>
            </div>

            {/* Magnetic Action Controls */}
            <div className="hero-stagger flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#projects"
                onMouseMove={handleMagneticMove}
                onMouseLeave={handleMagneticLeave}
                className="btn-shimmer group inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white shadow-[0_10px_28px_-6px_rgba(37,99,235,0.55)] transition-all duration-200 hover:bg-blue-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
              >
                <span>Select Mission</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </a>

              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                onMouseMove={handleMagneticMove}
                onMouseLeave={handleMagneticLeave}
                className="hud-panel inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-slate-800 transition-all duration-200 hover:text-blue-700 dark:text-slate-100 dark:hover:text-sky-300"
              >
                <Download className="h-4 w-4 text-blue-600 dark:text-sky-400" />
                <span>Resume</span>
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
                    className="hud-panel inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition-all duration-200 hover:text-blue-700 dark:text-slate-300 dark:hover:text-sky-300"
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
                    className="hud-panel inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition-all duration-200 hover:text-blue-700 dark:text-slate-300 dark:hover:text-sky-300"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Verified Telemetry Strip */}
            <div
              style={{ borderColor: 'var(--border-subtle)' }}
              className="hero-stagger grid grid-cols-1 gap-3 border-t pt-5 sm:grid-cols-3"
            >
              {(stats || []).map((item) => (
                <div
                  key={item.label}
                  onMouseMove={handleSpotlightMove}
                  onMouseLeave={handleSpotlightLeave}
                  className="hud-panel spotlight-card rounded-xl p-3.5"
                >
                  <div className="font-hud text-xl font-bold text-slate-900 dark:text-white">
                    <AnimatedStatValue value={item.value} />
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-semibold text-blue-700 dark:text-sky-400">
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

          {/* Right: Interactive 3D Character Card */}
          <div className="hero-stagger relative lg:col-span-5">
            <div
              onMouseMove={handleSpotlightMove}
              onMouseLeave={handleSpotlightLeave}
              className="spotlight-card animate-portrait-glow relative mx-auto max-w-sm overflow-hidden rounded-2xl p-[1.5px]"
            >
              {/* Rotating Energy Rim */}
              <div
                aria-hidden="true"
                className="animate-spin-slow pointer-events-none absolute -inset-24 bg-[conic-gradient(from_0deg,transparent_0_240deg,rgba(56,189,248,0.65)_305deg,rgba(139,92,246,0.75)_360deg)]"
              />

              <div className="hud-panel hud-corners relative rounded-2xl p-3.5">
                <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-600 dark:text-slate-400">
                  <span className="text-blue-700 dark:text-sky-400">UNIT // JITENDRA-01</span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    ACTIVE
                  </span>
                </div>

                <div className="relative overflow-hidden rounded-xl border border-blue-600/20 dark:border-sky-400/25">
                  <ParticlePortrait
                    src={profile?.photoUrl || '/images/profile.jpeg'}
                    alt={`${personal.name} portrait`}
                    className="aspect-[4/4.4] w-full rounded-xl"
                  />
                  {/* Subtle HUD scan bar overlay */}
                  <div
                    aria-hidden="true"
                    className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-sky-400/15 to-transparent"
                  />
                </div>

                <div className="mt-3 flex items-center justify-between px-0.5 font-mono text-xs">
                  <span className="font-bold text-slate-900 dark:text-slate-100">{personal.name}</span>
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400">
                    <MapPin className="h-3 w-3 text-blue-600 dark:text-sky-400" />
                    {personal.location || 'Navi Mumbai, India'}
                  </span>
                </div>

                <div
                  style={{ borderColor: 'var(--border-subtle)' }}
                  className="mt-2.5 flex flex-wrap gap-1.5 border-t pt-2.5 font-mono text-[10px]"
                >
                  {['Python', 'FastAPI', 'PostgreSQL', 'Node.js', 'React', 'Gemini AI'].map((tag) => (
                    <span
                      key={tag}
                      className="hud-inset rounded-md px-2 py-0.5 font-medium text-blue-700 dark:text-sky-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Cue */}
        <div className="mt-10 hidden justify-center lg:flex">
          <a
            href="#about"
            className="hud-panel inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-[11px] font-medium text-slate-700 transition-colors hover:text-blue-700 dark:text-slate-300 dark:hover:text-sky-300"
          >
            <span>Enter Player Profile</span>
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-blue-600 dark:text-sky-400" />
          </a>
        </div>
      </div>
    </section>
  );
}
