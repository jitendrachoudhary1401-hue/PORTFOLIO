import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Download, Github, Linkedin, Terminal } from 'lucide-react';
import ParticlePortrait from './ParticlePortrait';
import Reveal from './Reveal';
import { handleSpotlightLeave, handleSpotlightMove } from '../utils/spotlight';

const FOCUS_AREAS = [
  'FastAPI & Flask REST APIs',
  'PostgreSQL & Relational Schemas',
  'OCR, OpenCV & AI Pipelines',
  'React & TypeScript Dashboards',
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
    const duration = 850;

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

export default function Hero({ personal, profile, stats, resume, socials }) {
  const [focusIdx, setFocusIdx] = useState(0);
  const resumeHref = encodeURI(resume?.fileUrl || '/images/Jitendra Choudhary - Resume.pdf');

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      setFocusIdx((prev) => (prev + 1) % FOCUS_AREAS.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section id="top" className="border-b border-slate-800/70 py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Staggered Positioning, Pitch, CTAs, Proof Strip */}
          <div className="space-y-6 lg:col-span-7">
            <Reveal immediate delay={0} className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-md border border-blue-500/25 bg-blue-500/10 px-3 py-1 font-mono text-xs text-blue-300">
                <Terminal className="h-3.5 w-3.5" />
                <span>{personal.role}</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-md border border-slate-800 bg-[#11151E]/90 px-3 py-1 font-mono text-xs text-slate-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
                <span key={focusIdx} className="animate-ticker inline-block text-sky-300">
                  {FOCUS_AREAS[focusIdx]}
                </span>
              </div>
            </Reveal>

            <Reveal immediate delay={90} className="space-y-4">
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-100 sm:text-5xl lg:text-[3.1rem] lg:leading-[1.08]">
                {personal.headline || 'Backend & Full-Stack Developer'}
                <span className="mt-1 block">
                  <span className="gradient-text-animated">
                    {personal.subheadline || 'Computer Engineering Student'}
                  </span>
                  <span className="cursor-blink ml-1 inline-block font-mono text-sky-400">_</span>
                </span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {personal.heroIntro}
              </p>
            </Reveal>

            {/* Direct Actions */}
            <Reveal immediate delay={180} className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#projects"
                className="btn-shimmer group inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-500 hover:shadow-[0_10px_28px_-6px_rgba(37,99,235,0.65)]"
              >
                <span>View Projects</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </a>
              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-sm font-medium text-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/50 hover:text-white hover:shadow-[0_8px_22px_-8px_rgba(59,130,246,0.35)]"
              >
                <Download className="h-4 w-4 text-blue-400" />
                <span>Download Resume</span>
              </a>
              <div className="flex items-center gap-2 pl-1">
                {socials?.github && (
                  <a
                    href={socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub Profile"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-slate-400 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/50 hover:text-white"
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
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-slate-400 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/50 hover:text-white"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                )}
              </div>
            </Reveal>

            {/* Credible Proof Strip */}
            <Reveal immediate delay={260} className="grid grid-cols-1 gap-3 border-t border-slate-800/80 pt-6 sm:grid-cols-3">
              {(stats || []).map((item) => (
                <div
                  key={item.label}
                  onMouseMove={handleSpotlightMove}
                  onMouseLeave={handleSpotlightLeave}
                  className="spotlight-card rounded-xl border border-slate-800/90 bg-[#11151E]/90 p-3.5 hover:border-blue-500/45 hover:shadow-[0_10px_28px_-10px_rgba(59,130,246,0.32)]"
                >
                  <div className="font-display text-xl font-bold text-slate-100">
                    <AnimatedStatValue value={item.value} />
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-blue-400">{item.label}</div>
                  {item.detail && (
                    <div className="mt-1 font-mono text-[11px] text-slate-400">{item.detail}</div>
                  )}
                </div>
              ))}
            </Reveal>
          </div>

          {/* Right: Load-Only Particle Portrait with Animated Frame Halo */}
          <div className="relative lg:col-span-5">
            {/* Subtle Floating Stack Badges Around Frame */}
            <div className="animate-float-bob pointer-events-none absolute -left-2 top-6 z-20 hidden rounded-lg border border-blue-500/30 bg-[#0D1119]/90 px-2.5 py-1 font-mono text-[11px] text-blue-300 shadow-lg backdrop-blur-md sm:block">
              &lt;FastAPI /&gt;
            </div>
            <div className="animate-float-bob-delayed pointer-events-none absolute -right-2 bottom-20 z-20 hidden rounded-lg border border-sky-500/30 bg-[#0D1119]/90 px-2.5 py-1 font-mono text-[11px] text-sky-300 shadow-lg backdrop-blur-md sm:block">
              PostgreSQL · React
            </div>

            {/* Subtle Rotating Conic Glow Rim */}
            <div className="relative mx-auto max-w-sm rounded-2xl p-[1px] overflow-hidden animate-portrait-glow">
              <div
                aria-hidden="true"
                className="animate-spin-slow pointer-events-none absolute -inset-24 bg-[conic-gradient(from_0deg,transparent_0_250deg,rgba(56,189,248,0.55)_310deg,rgba(37,99,235,0.7)_360deg)]"
              />
              <div className="relative rounded-2xl border border-slate-800/80 bg-[#11151E] p-3">
                <ParticlePortrait
                  src={profile?.photoUrl || '/images/profile.jpeg'}
                  alt={`${personal.name} portrait`}
                  className="aspect-[4/4.6] w-full rounded-xl border border-slate-800/80"
                />
                <div className="mt-3 flex items-center justify-between px-1 font-mono text-xs text-slate-400">
                  <span>{personal.name}</span>
                  <span className="text-slate-500">{personal.location || 'India'}</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-slate-800/70 pt-2.5 font-mono text-[10px] text-slate-400">
                  <span className="rounded bg-slate-900 px-2 py-0.5 text-blue-300">Python</span>
                  <span className="rounded bg-slate-900 px-2 py-0.5 text-blue-300">FastAPI / Flask</span>
                  <span className="rounded bg-slate-900 px-2 py-0.5 text-blue-300">PostgreSQL</span>
                  <span className="rounded bg-slate-900 px-2 py-0.5 text-blue-300">React</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle Scroll Cue */}
        <div className="mt-10 hidden justify-center lg:flex">
          <a
            href="#about"
            className="inline-flex items-center gap-2 rounded-full border border-slate-800/90 bg-[#11151E]/80 px-3.5 py-1.5 font-mono text-[11px] text-slate-400 transition-colors hover:border-blue-500/40 hover:text-blue-300"
          >
            <span>Scroll to explore</span>
            <ArrowDown className="h-3 w-3 animate-bounce text-blue-400" />
          </a>
        </div>
      </div>
    </section>
  );
}
