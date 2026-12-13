import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, ExternalLink, Trophy } from 'lucide-react';
import { handleSpotlightLeave, handleSpotlightMove } from '../utils/spotlight';

gsap.registerPlugin(ScrollTrigger);

const CERT_FILTERS = [
  { id: 'all', label: 'All Credentials' },
  { id: 'high', label: 'Awards & Hackathons' },
  { id: 'standard', label: 'Contests & Workshops' },
];

export default function Achievements({ certificates, onSelectCertificate }) {
  const [filter, setFilter] = useState('all');
  const sectionRef = useRef(null);

  const items = (certificates || [])
    .filter((c) => c.isPublished !== false)
    .sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));

  const visible = items.filter((cert) => {
    if (filter === 'high') return cert.tier === 'high';
    if (filter === 'standard') return cert.tier !== 'high';
    return true;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !sectionRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const mm = gsap.matchMedia();

    const setupAchMotion = (xOffset) => {
      // Scroll-scrubbed editorial timeline progress rail
      gsap.fromTo(
        '[data-ach-rail]',
        { scaleX: 0.08 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            end: 'bottom 70%',
            scrub: 0.85,
          },
        }
      );

      // Sequential editorial horizontal reveal for each achievement card
      gsap.utils.toArray('[data-ach-card]').forEach((card, idx) => {
        gsap.fromTo(
          card,
          { x: xOffset, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.62,
            delay: (idx % 3) * 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: card,
              start: 'top 94%',
              once: true,
            },
          }
        );
      });

      ScrollTrigger.refresh();
    };

    mm.add('(min-width: 768px)', () => setupAchMotion(58));
    mm.add('(max-width: 767px)', () => setupAchMotion(26));

    return () => mm.revert();
  }, [filter, visible.length]);

  return (
    <section
      id="achievements"
      ref={sectionRef}
      style={{ borderColor: 'var(--border-subtle)' }}
      className="overflow-hidden border-b py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-700 dark:text-cyan-400">
              04 // Achievements &amp; Credentials
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Ranked Wins, Hackathons &amp; Workshops
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter credentials">
            {CERT_FILTERS.map((tab) => {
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

        {/* Scroll-Scrubbed Editorial Timeline & Milestone Strip */}
        <div className="mb-7 space-y-2.5">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
            <span>Timeline Sequence</span>
            <span className="text-blue-700 dark:text-cyan-300">
              {visible.length} Verified {visible.length === 1 ? 'Record' : 'Records'}
            </span>
          </div>
          <div className="h-[2.5px] w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800/80">
            <div
              data-ach-rail
              className="h-full w-full origin-left bg-gradient-to-r from-blue-600 via-cyan-400 to-sky-400 will-change-transform"
            />
          </div>
        </div>

        <div data-ach-grid className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((cert, idx) => {
            const imgSrc = cert.imageUrl || cert.fileUrl || '';
            const isHighSignal = cert.tier === 'high';

            return (
              <div
                key={`${filter}-${cert.id || cert.title}`}
                data-ach-card
                onMouseMove={handleSpotlightMove}
                onMouseLeave={handleSpotlightLeave}
                className="editorial-panel editorial-frame spotlight-card group flex h-full flex-col justify-between rounded-2xl p-5 will-change-transform"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold uppercase ${
                        isHighSignal
                          ? 'border border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'editorial-inset text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isHighSignal ? <Trophy className="h-3 w-3" /> : <Award className="h-3 w-3" />}
                      <span>{cert.badge || 'CREDENTIAL'}</span>
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">
                      #{String(idx + 1).padStart(2, '0')} · {cert.date}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectCertificate(cert)}
                    className="group/thumb relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-blue-600/20 bg-slate-100 text-left focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-cyan-400/20 dark:bg-slate-950"
                  >
                    <img
                      src={encodeURI(imgSrc)}
                      alt={cert.title}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover/thumb:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/55 opacity-0 transition-opacity duration-200 group-hover/thumb:opacity-100">
                      <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/50 bg-slate-950/90 px-3 py-1 font-mono text-[11px] font-medium text-cyan-300">
                        <span>Inspect</span>
                        <ExternalLink className="h-3 w-3" />
                      </span>
                    </div>
                  </button>

                  <div>
                    <h3 className="font-display text-base font-bold leading-snug text-slate-900 dark:text-slate-100">
                      {cert.title}
                    </h3>
                    <div className="mt-1 font-mono text-xs font-semibold text-blue-700 dark:text-cyan-400">
                      {cert.issuer}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {cert.description}
                    </p>
                  </div>
                </div>

                <div
                  style={{ borderColor: 'var(--border-subtle)' }}
                  className="mt-4 border-t pt-3"
                >
                  <button
                    type="button"
                    onClick={() => onSelectCertificate(cert)}
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-blue-700 transition-colors hover:text-blue-500 dark:text-cyan-400 dark:hover:text-cyan-300"
                  >
                    <span>Preview Credential</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
