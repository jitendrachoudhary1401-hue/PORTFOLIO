import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  BrainCircuit,
  Code2,
  Database,
  Layout,
  Server,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { handleSpotlightLeave, handleSpotlightMove } from '../utils/spotlight';

gsap.registerPlugin(ScrollTrigger);

const CATEGORY_ICONS = {
  'Programming Languages': Code2,
  'Frontend Development': Layout,
  'Backend Development': Server,
  'AI / Machine Learning': BrainCircuit,
  Databases: Database,
  'Developer Tools': Wrench,
};

export default function Skills({ skills }) {
  const sectionRef = useRef(null);
  const groups = Array.isArray(skills) ? skills : [];
  const [selectedNode, setSelectedNode] = useState(() => {
    const firstGroup = groups[0];
    const firstItem = firstGroup?.items?.[0];
    return firstItem ? { ...firstItem, category: firstGroup.category } : null;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !sectionRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const mm = gsap.matchMedia();

    const setupSkillsMotion = (driftPx) => {
      // Subtle horizontal glide on the section header band
      gsap.fromTo(
        '[data-skills-heading]',
        { x: -driftPx, opacity: 0.45 },
        {
          x: 0,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 92%',
            end: 'top 55%',
            scrub: 0.9,
          },
        }
      );

      const cards = gsap.utils.toArray('[data-skill-card]');
      cards.forEach((card, idx) => {
        const num = card.querySelector('[data-skill-num]');
        const items = card.querySelectorAll('[data-skill-item]');
        const dir = idx % 2 === 0 ? -1 : 1;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            toggleActions: 'play none none reverse',
          },
        });

        if (num) {
          tl.fromTo(
            num,
            { yPercent: 105, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.72,
              ease: 'power4.out',
            }
          );
        }

        if (items.length) {
          tl.fromTo(
            items,
            { x: dir * 14, y: 12, opacity: 0 },
            {
              x: 0,
              y: 0,
              opacity: 1,
              duration: 0.45,
              stagger: 0.055,
              ease: 'power2.out',
            },
            '-=0.45'
          );
        }

        // Scroll-linked subtle horizontal drift across viewport traversal
        gsap.fromTo(
          card,
          { x: dir * driftPx * 0.45 },
          {
            x: -dir * driftPx * 0.35,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.1,
            },
          }
        );
      });
    };

    mm.add('(min-width: 768px)', () => setupSkillsMotion(20));
    mm.add('(max-width: 767px)', () => setupSkillsMotion(8));

    return () => mm.revert();
  }, [groups.length]);

  return (
    <section
      id="skills"
      ref={sectionRef}
      style={{ borderColor: 'var(--border-subtle)' }}
      className="overflow-hidden border-b py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          data-skills-heading
          className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-700 dark:text-cyan-400">
              03 // Technical Skills
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Core Stack &amp; System Evidence
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
            Every skill below maps directly to shipped backend APIs, ML pipelines, and full-stack deployments.
          </p>
        </div>

        {/* Active Evidence Readout */}
        <div className="editorial-panel editorial-frame mb-6 flex flex-col items-start justify-between gap-3 rounded-2xl px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-blue-600 dark:bg-cyan-400" />
            <div>
              <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-blue-700 dark:text-cyan-400">
                Selected Capability
              </div>
              <div className="font-display text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                {selectedNode ? `${selectedNode.category} · ${selectedNode.name}` : 'Hover or click any skill'}
              </div>
            </div>
          </div>

          <div className="editorial-inset inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-xs text-slate-700 dark:text-slate-200">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-cyan-400" />
            <span>{selectedNode?.evidence || 'Evidence tied to shipped production systems'}</span>
          </div>
        </div>

        {/* Animated Numbered Typography Cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group, idx) => {
            const Icon = CATEGORY_ICONS[group.category] || Server;
            const numLabel = String(idx + 1).padStart(2, '0');

            return (
              <div
                key={group.category}
                data-skill-card
                onMouseMove={handleSpotlightMove}
                onMouseLeave={handleSpotlightLeave}
                className="editorial-panel editorial-frame spotlight-card group h-full rounded-2xl p-5 will-change-transform sm:p-6"
              >
                <div
                  style={{ borderColor: 'var(--border-subtle)' }}
                  className="mb-4 flex items-end justify-between border-b pb-3.5"
                >
                  <div className="space-y-1.5">
                    <div className="overflow-hidden leading-none">
                      <span
                        data-skill-num
                        className="gradient-text-animated inline-block font-display text-5xl font-bold tracking-tighter sm:text-6xl"
                      >
                        {numLabel}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {group.category}
                    </h3>
                  </div>

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-600/25 bg-blue-600/10 text-blue-700 transition-transform duration-300 group-hover:scale-105 dark:border-cyan-400/25 dark:bg-cyan-400/10 dark:text-cyan-300">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>

                <ul className="space-y-2.5">
                  {(group.items || []).map((item) => {
                    const isSelected = selectedNode?.name === item.name;
                    return (
                      <li key={item.name} data-skill-item>
                        <button
                          type="button"
                          onMouseEnter={() => setSelectedNode({ ...item, category: group.category })}
                          onClick={() => setSelectedNode({ ...item, category: group.category })}
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition-all duration-200 hover:translate-x-1 ${
                            isSelected
                              ? 'border-blue-600/50 bg-blue-600/10 dark:border-cyan-400/50 dark:bg-cyan-400/10'
                              : 'editorial-inset hover:border-blue-500/40'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                              {item.name}
                            </span>
                            <span
                              className={`h-1.5 w-1.5 rounded-full transition-colors ${
                                isSelected
                                  ? 'bg-blue-600 dark:bg-cyan-400'
                                  : 'bg-slate-300 dark:bg-slate-700'
                              }`}
                            />
                          </div>
                          <div className="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                            {item.evidence}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
