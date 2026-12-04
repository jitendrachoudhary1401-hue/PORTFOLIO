import { Database, Server, Layout, CloudCog } from 'lucide-react';
import Reveal from './Reveal';
import { handleSpotlightLeave, handleSpotlightMove } from '../utils/spotlight';

const CATEGORY_ICONS = {
  'Backend & APIs': Server,
  'Databases & Auth': Database,
  'Frontend & Tooling': Layout,
  'AI Pipelines & Deployment': CloudCog,
};

export default function Skills({ skills }) {
  const groups = Array.isArray(skills) ? skills : [];

  return (
    <section id="skills" className="border-b border-slate-800/70 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-400">
              03 // Technical Skills
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
              Backend-First Stack &amp; Evidence
            </h2>
          </div>
          <p className="max-w-md text-xs text-slate-400 sm:text-sm">
            Every skill listed below is tied directly to shipped applications and hackathon systems.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {groups.map((group, idx) => {
            const Icon = CATEGORY_ICONS[group.category] || Server;
            return (
              <Reveal key={group.category} delay={idx * 75}>
                <div
                  onMouseMove={handleSpotlightMove}
                  onMouseLeave={handleSpotlightLeave}
                  className="spotlight-card group h-full rounded-2xl border border-slate-800 bg-[#11151E]/90 p-5 hover:border-blue-500/40 hover:shadow-[0_12px_32px_-12px_rgba(59,130,246,0.28)] sm:p-6"
                >
                  <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/30 bg-blue-500/10 text-blue-400 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h3 className="font-display text-base font-bold text-slate-100">
                        {group.category}
                      </h3>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500">
                      {(group.items || []).length} items
                    </span>
                  </div>

                  <ul className="space-y-2.5">
                    {(group.items || []).map((item) => (
                      <li
                        key={item.name}
                        className="flex flex-col justify-between gap-1 rounded-xl border border-slate-800/80 border-l-2 border-l-slate-700 bg-[#0B0E14]/90 px-3.5 py-2.5 transition-all duration-200 hover:translate-x-1 hover:border-slate-700 hover:border-l-blue-400 sm:flex-row sm:items-center sm:gap-3"
                      >
                        <span className="font-mono text-xs font-semibold text-slate-100 sm:text-sm">
                          {item.name}
                        </span>
                        <span className="text-xs text-slate-400 sm:text-right">
                          {item.evidence}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
