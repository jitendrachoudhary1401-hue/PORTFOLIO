import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Eye, ExternalLink, Github, Lock, Cpu, Wrench } from 'lucide-react';
import MissionVisual from './MissionVisual';
import { handleSpotlightLeave, handleSpotlightMove } from '../utils/spotlight';

gsap.registerPlugin(ScrollTrigger);

const PROJECT_FILTERS = [
  { id: 'all', label: 'All Projects' },
  { id: 'live', label: 'Live Deployed' },
  { id: 'backend-ai', label: 'Backend & AI' },
  { id: 'ml', label: 'ML & Data' },
];

export default function Projects({ projects, onSelectProject }) {
  const [filter, setFilter] = useState('all');
  const sectionRef = useRef(null);

  const published = (projects || [])
    .filter((p) => p.isPublished !== false)
    .sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));

  const visible = published.filter((proj) => {
    if (filter === 'live') return Boolean(proj.liveUrl);
    const text = `${proj.category || ''} ${(proj.technologies || []).join(' ')}`.toLowerCase();
    if (filter === 'backend-ai') {
      return (
        text.includes('fastapi') ||
        text.includes('flask') ||
        text.includes('node.js') ||
        text.includes('postgres') ||
        text.includes('gemini')
      );
    }
    if (filter === 'ml') {
      return (
        text.includes('scikit') ||
        text.includes('ocr') ||
        text.includes('opencv') ||
        text.includes('dbscan') ||
        text.includes('ai')
      );
    }
    return true;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !sectionRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('[data-proj-card]');
      cards.forEach((card) => {
        const visual = card.querySelector('[data-proj-visual]');
        const title = card.querySelector('[data-proj-title]');
        const body = card.querySelector('[data-proj-body]');
        const badges = card.querySelectorAll('[data-proj-tech]');

        // Masked image + staggered title reveal (never leaves scrolled cards hidden)
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 94%',
            once: true,
          },
        });

        if (visual) {
          tl.fromTo(
            visual,
            { clipPath: 'inset(12% 4% 12% 4% round 12px)', scale: 1.09, opacity: 0.7 },
            {
              clipPath: 'inset(0% 0% 0% 0% round 12px)',
              scale: 1,
              opacity: 1,
              duration: 0.85,
              ease: 'power3.out',
            }
          );
        }

        if (title) {
          tl.fromTo(
            title,
            { yPercent: 105, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.6,
              ease: 'power3.out',
            },
            '-=0.55'
          );
        }

        if (body) {
          tl.fromTo(
            body,
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              ease: 'power2.out',
            },
            '-=0.4'
          );
        }

        if (badges.length) {
          tl.fromTo(
            badges,
            { y: 8, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.35,
              stagger: 0.035,
              ease: 'power2.out',
            },
            '-=0.35'
          );
        }

        // Scroll-linked subtle depth parallax on visual & card focus scale
        if (visual) {
          gsap.fromTo(
            visual,
            { y: 14 },
            {
              y: -12,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.9,
              },
            }
          );
        }
      });

      ScrollTrigger.refresh();
    }, sectionRef);

    return () => ctx.revert();
  }, [filter, visible.length]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      style={{ borderColor: 'var(--border-subtle)' }}
      className="overflow-hidden border-b py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-700 dark:text-cyan-400">
              02 // Projects
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Selected Systems &amp; Engineering Builds
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
            {PROJECT_FILTERS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-xl px-3.5 py-1.5 font-mono text-xs font-semibold transition-all duration-200 ${
                    active
                      ? 'bg-blue-600 text-white shadow-[0_8px_20px_-6px_rgba(37,99,235,0.55)] dark:bg-cyan-400 dark:text-slate-950'
                      : 'editorial-panel text-slate-700 hover:text-blue-700 dark:text-slate-300 dark:hover:text-cyan-300'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {visible.map((proj, idx) => {
            const title = proj.title || proj.name;
            const outcome = proj.outcome || proj.description;
            const techs = Array.isArray(proj.technologies) ? proj.technologies : [];
            const isLead = visible.length % 2 === 1 && idx === 0;

            return (
              <article
                key={`${filter}-${proj.id || title}`}
                data-proj-card
                onMouseMove={handleSpotlightMove}
                onMouseLeave={handleSpotlightLeave}
                className={`editorial-panel editorial-frame spotlight-card group flex h-full flex-col justify-between rounded-2xl p-5 sm:p-6 ${
                  isLead ? 'lg:col-span-2 lg:grid lg:grid-cols-12 lg:gap-8' : ''
                }`}
              >
                {/* Prominent Cinematic Visual for Stacked Cards */}
                {!isLead && (
                  <div data-proj-visual className="mb-4 overflow-hidden rounded-xl will-change-transform">
                    <MissionVisual project={proj} />
                  </div>
                )}

                <div className={`flex flex-col justify-between space-y-4 ${isLead ? 'lg:col-span-6' : ''}`}>
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-700 dark:text-cyan-400">
                        {String(idx + 1).padStart(2, '0')} · {proj.category || 'SYSTEM'}
                      </span>
                      {proj.liveUrl ? (
                        <span className="rounded-md border border-emerald-600/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300">
                          Live
                        </span>
                      ) : (
                        <span className="rounded-md border border-blue-600/25 bg-blue-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-blue-700 dark:border-cyan-400/30 dark:text-cyan-300">
                          Build Ready
                        </span>
                      )}
                    </div>

                    <div>
                      <div className="overflow-hidden">
                        <h3
                          data-proj-title
                          className="font-display text-xl font-bold text-slate-900 transition-colors group-hover:text-blue-700 dark:text-white dark:group-hover:text-cyan-300 sm:text-2xl"
                        >
                          {title}
                        </h3>
                      </div>
                      {proj.subtitle && (
                        <p className="mt-0.5 font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                          {proj.subtitle}
                        </p>
                      )}
                    </div>

                    <div data-proj-body className="space-y-3.5">
                      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {outcome}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {techs.map((tech) => (
                          <span
                            key={tech}
                            data-proj-tech
                            className="editorial-inset rounded-md px-2.5 py-1 font-mono text-[11px] font-medium text-slate-800 dark:text-slate-200"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="editorial-inset space-y-2 rounded-xl p-3.5 text-xs leading-relaxed">
                        {proj.role && (
                          <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                            <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-cyan-400" />
                            <p>
                              <span className="font-semibold text-slate-900 dark:text-slate-100">Role: </span>
                              {proj.role}
                            </p>
                          </div>
                        )}
                        {proj.challenge && (
                          <div className="flex items-start gap-2 text-slate-600 dark:text-slate-400">
                            <Cpu className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <p>
                              <span className="font-semibold text-slate-900 dark:text-slate-200">
                                Challenge:{' '}
                              </span>
                              {proj.challenge}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{ borderColor: 'var(--border-subtle)' }}
                    className="flex flex-wrap items-center gap-2.5 border-t pt-4 font-mono text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProject?.(proj)}
                      className="btn-shimmer inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-500 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>View Details</span>
                    </button>

                    {proj.liveUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-inset inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-semibold text-blue-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500 dark:text-cyan-300"
                      >
                        <span>Live Demo</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}

                    {proj.githubUrl ? (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editorial-inset inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-medium text-slate-800 transition-all duration-200 hover:-translate-y-0.5 hover:text-blue-700 dark:text-slate-200 dark:hover:text-cyan-300"
                      >
                        <Github className="h-3.5 w-3.5" />
                        <span>GitHub</span>
                      </a>
                    ) : (
                      <span className="editorial-inset inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-slate-500 dark:text-slate-400">
                        <Lock className="h-3.5 w-3.5" />
                        <span>{proj.repoNote || 'Private Repo'}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Prominent Side Visual for Lead Card */}
                {isLead && (
                  <div className="mt-5 flex items-center lg:col-span-6 lg:mt-0">
                    <div data-proj-visual className="w-full overflow-hidden rounded-xl will-change-transform">
                      <MissionVisual project={proj} className="w-full" />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
