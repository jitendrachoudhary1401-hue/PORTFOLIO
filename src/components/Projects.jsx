import { useState } from 'react';
import { ExternalLink, Github, Lock, Wrench, Cpu } from 'lucide-react';
import Reveal from './Reveal';
import { handleSpotlightLeave, handleSpotlightMove } from '../utils/spotlight';

const PROJECT_FILTERS = [
  { id: 'all', label: 'All Builds' },
  { id: 'live', label: 'Live Deployed' },
  { id: 'backend-ai', label: 'Backend & AI' },
];

export default function Projects({ projects }) {
  const [filter, setFilter] = useState('all');

  const published = (projects || [])
    .filter((p) => p.isPublished !== false)
    .sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));

  const visible = published.filter((proj) => {
    if (filter === 'live') return Boolean(proj.liveUrl);
    if (filter === 'backend-ai') {
      const text = `${proj.category || ''} ${(proj.technologies || []).join(' ')}`.toLowerCase();
      return text.includes('python') || text.includes('fastapi') || text.includes('flask') || text.includes('postgres');
    }
    return true;
  });

  return (
    <section id="projects" className="border-b border-slate-800/70 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-400">
              02 // Projects
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
              Selected Systems &amp; Full-Stack Builds
            </h2>
          </div>

          {/* Interactive Filter Tabs */}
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
                  className={`rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-all duration-200 ${
                    active
                      ? 'bg-blue-600 text-white shadow-[0_6px_18px_-4px_rgba(37,99,235,0.65)]'
                      : 'border border-slate-800 bg-[#11151E] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Scannable 2-Column Responsive Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {visible.map((proj, idx) => {
            const title = proj.title || proj.name;
            const outcome = proj.outcome || proj.description;
            const techs = Array.isArray(proj.technologies) ? proj.technologies : [];
            const isLead = visible.length % 2 === 1 && idx === 0;

            return (
              <Reveal
                key={`${filter}-${proj.id || title}`}
                delay={idx * 70}
                className={isLead ? 'lg:col-span-2' : ''}
              >
                <article
                  onMouseMove={handleSpotlightMove}
                  onMouseLeave={handleSpotlightLeave}
                  className={`spotlight-card group flex h-full flex-col justify-between rounded-2xl border border-slate-800 bg-[#11151E]/90 p-5 hover:border-blue-500/45 hover:shadow-[0_14px_38px_-12px_rgba(59,130,246,0.3)] sm:p-6 ${
                    isLead ? 'lg:grid lg:grid-cols-12 lg:gap-7' : ''
                  }`}
                >
                  {/* Left / Main Content */}
                  <div className={`flex flex-col justify-between space-y-4 ${isLead ? 'lg:col-span-7' : ''}`}>
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                          0{idx + 1} · {proj.category || 'PROJECT'}
                        </span>
                        {proj.featured && (
                          <span className="rounded border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-blue-300">
                            Featured
                          </span>
                        )}
                      </div>

                      {/* 1. Name + 1-Line Outcome */}
                      <div>
                        <h3 className="font-display text-xl font-bold text-slate-100 transition-colors group-hover:text-blue-300">
                          {title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                          {outcome}
                        </p>
                      </div>

                      {/* Thumbnail (inside stacked cards) */}
                      {!isLead && proj.thumbnailUrl && (
                        <div className="relative aspect-video overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                          <img
                            src={encodeURI(proj.thumbnailUrl)}
                            alt={title}
                            loading="lazy"
                            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        </div>
                      )}

                      {/* 2. Backend & Tech Stack Badges */}
                      <div className="flex flex-wrap gap-1.5">
                        {techs.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-slate-700/90 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-200 transition-colors group-hover:border-slate-600"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {/* 3. Role + Hardest Technical Challenge Solved */}
                      <div className="space-y-2 rounded-xl border border-slate-800/90 bg-[#0B0E14]/90 p-3.5 text-xs leading-relaxed">
                        {proj.role && (
                          <div className="flex items-start gap-2 text-slate-300">
                            <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                            <p>
                              <span className="font-semibold text-slate-100">My Role: </span>
                              {proj.role}
                            </p>
                          </div>
                        )}
                        {proj.challenge && (
                          <div className="flex items-start gap-2 text-slate-400">
                            <Cpu className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            <p>
                              <span className="font-semibold text-slate-200">Hardest Challenge: </span>
                              {proj.challenge}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 4. Direct, Always-Visible Links */}
                    <div className="flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-4 font-mono text-xs">
                      {proj.liveUrl ? (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-shimmer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-500 hover:shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)]"
                        >
                          <span>Live Demo</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-slate-400">
                          Prototype Stage
                        </span>
                      )}

                      {proj.githubUrl ? (
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 font-medium text-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/50 hover:text-white"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>GitHub Repo</span>
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-slate-400">
                          <Lock className="h-3.5 w-3.5" />
                          <span>{proj.repoNote || 'Repository Private'}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Thumbnail for Lead Card */}
                  {isLead && proj.thumbnailUrl && (
                    <div className="mt-5 flex items-center lg:col-span-5 lg:mt-0">
                      <div className="aspect-video w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                        <img
                          src={encodeURI(proj.thumbnailUrl)}
                          alt={title}
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
