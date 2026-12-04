import { useEffect } from 'react';
import { CheckCircle2, Cpu, ExternalLink, Github, Lock, Wrench, X } from 'lucide-react';
import MissionVisual from './MissionVisual';

export default function MissionModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const techs = Array.isArray(project.technologies) ? project.technologies : [];
  const highlights = Array.isArray(project.highlights) ? project.highlights : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mission-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
    >
      <div className="hud-panel hud-corners animate-modal-in flex max-h-[90vh] w-full max-w-3xl flex-col overflow-y-auto rounded-2xl p-5 sm:p-7">
        {/* Header */}
        <div
          style={{ borderColor: 'var(--border-subtle)' }}
          className="flex items-start justify-between gap-4 border-b pb-4"
        >
          <div className="min-w-0">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-blue-700 dark:text-sky-400">
              {project.code || 'MISSION BRIEFING'} · {project.category}
            </span>
            <h3
              id="mission-modal-title"
              className="mt-1 font-hud text-xl font-bold text-slate-900 dark:text-white sm:text-2xl"
            >
              {project.title}
            </h3>
            {project.subtitle && (
              <p className="mt-0.5 text-sm font-medium text-slate-600 dark:text-slate-300">
                {project.subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close mission details"
            className="hud-inset inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-700 transition-colors hover:text-blue-600 dark:text-slate-300 dark:hover:text-sky-300"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Visual & Brief */}
        <div className="mt-5 space-y-5">
          <MissionVisual project={project} />

          <div className="space-y-2">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-sky-400">
              Mission Overview
            </h4>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {project.description || project.outcome}
            </p>
          </div>

          {highlights.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-sky-400">
                System Architecture Highlights
              </h4>
              <ul className="space-y-2">
                {highlights.map((item) => (
                  <li
                    key={item}
                    className="hud-inset flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {project.role && (
              <div className="hud-inset rounded-xl p-3.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                <div className="mb-1 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase text-blue-700 dark:text-sky-400">
                  <Wrench className="h-3.5 w-3.5" />
                  <span>Assigned Role</span>
                </div>
                <p>{project.role}</p>
              </div>
            )}

            {project.challenge && (
              <div className="hud-inset rounded-xl p-3.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                <div className="mb-1 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase text-emerald-700 dark:text-emerald-400">
                  <Cpu className="h-3.5 w-3.5" />
                  <span>Technical Challenge Solved</span>
                </div>
                <p>{project.challenge}</p>
              </div>
            )}
          </div>

          <div>
            <div className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Technology Loadout
            </div>
            <div className="flex flex-wrap gap-1.5">
              {techs.map((tech) => (
                <span
                  key={tech}
                  className="hud-inset rounded-lg px-2.5 py-1 font-mono text-xs font-medium text-slate-800 dark:text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Actions Footer */}
        <div
          style={{ borderColor: 'var(--border-subtle)' }}
          className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4 font-mono text-xs"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shimmer inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white transition-all hover:bg-blue-500 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
              >
                <span>Live Demo</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hud-inset inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold text-slate-800 transition-colors hover:text-blue-700 dark:text-slate-100 dark:hover:text-sky-300"
              >
                <Github className="h-3.5 w-3.5" />
                <span>GitHub Repo</span>
              </a>
            ) : (
              <span className="hud-inset inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-slate-600 dark:text-slate-400">
                <Lock className="h-3.5 w-3.5" />
                <span>{project.repoNote || 'Repository Private'}</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            Close Briefing
          </button>
        </div>
      </div>
    </div>
  );
}
