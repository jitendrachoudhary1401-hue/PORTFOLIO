import { Compass, Crosshair, GraduationCap, Route, Target, UserCheck } from 'lucide-react';
import Reveal from './Reveal';
import { handleSpotlightLeave, handleSpotlightMove } from '../utils/spotlight';

export default function About({ personal, education }) {
  const publishedEducation = (education || [])
    .filter((e) => e.isPublished !== false)
    .sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));

  const objectives = Array.isArray(personal.currentObjectives) ? personal.currentObjectives : [];

  return (
    <section
      id="about"
      style={{ borderColor: 'var(--border-subtle)' }}
      className="border-b py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-700 dark:text-sky-400">
            01 // PLAYER PROFILE
          </p>
          <h2 className="mt-1 font-hud text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Engineering Dossier &amp; Academic Background
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Player Profile, Development Focus, Learning Journey */}
          <div className="space-y-5 lg:col-span-7">
            <Reveal delay={40}>
              <div
                onMouseMove={handleSpotlightMove}
                onMouseLeave={handleSpotlightLeave}
                className="hud-panel hud-corners spotlight-card rounded-2xl p-6"
              >
                <div className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-sky-400">
                  <UserCheck className="h-4 w-4" />
                  <span>Player Profile</span>
                </div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-base">
                  {personal.about}
                </p>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Reveal delay={90}>
                <div
                  onMouseMove={handleSpotlightMove}
                  onMouseLeave={handleSpotlightLeave}
                  className="hud-panel spotlight-card h-full rounded-2xl p-5"
                >
                  <div className="mb-2.5 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-violet-400">
                    <Crosshair className="h-4 w-4" />
                    <span>Development Focus</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {personal.aboutSecondary}
                  </p>
                </div>
              </Reveal>

              <Reveal delay={140}>
                <div
                  onMouseMove={handleSpotlightMove}
                  onMouseLeave={handleSpotlightLeave}
                  className="hud-panel spotlight-card h-full rounded-2xl p-5"
                >
                  <div className="mb-2.5 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-cyan-400">
                    <Route className="h-4 w-4" />
                    <span>Learning Journey</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {personal.learningJourney}
                  </p>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Right Column: Education + Current Objectives */}
          <div className="space-y-5 lg:col-span-5">
            <Reveal delay={110}>
              <div className="hud-panel hud-corners rounded-2xl p-5 sm:p-6">
                <div className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-sky-400">
                  <GraduationCap className="h-4 w-4" />
                  <span>Education</span>
                </div>

                <div className="space-y-3">
                  {publishedEducation.map((edu) => (
                    <div
                      key={`${edu.institution}-${edu.startYear}`}
                      className="hud-inset rounded-xl p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                          {edu.degree}
                        </h3>
                        <span className="rounded-md border border-blue-600/25 bg-blue-600/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-700 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-300">
                          {edu.startYear} — {edu.endYear}
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {edu.institution}
                      </div>
                      {edu.specialization && (
                        <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {edu.specialization}
                        </div>
                      )}
                      {edu.description && (
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {edu.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={170}>
              <div
                onMouseMove={handleSpotlightMove}
                onMouseLeave={handleSpotlightLeave}
                className="hud-panel spotlight-card rounded-2xl p-5 sm:p-6"
              >
                <div className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  <Target className="h-4 w-4" />
                  <span>Current Objectives</span>
                </div>
                <ul className="space-y-2.5">
                  {objectives.map((goal) => (
                    <li
                      key={goal}
                      className="hud-inset flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200"
                    >
                      <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-sky-400" />
                      <span>{goal}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
