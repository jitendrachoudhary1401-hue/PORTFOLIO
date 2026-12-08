import { Compass, Crosshair, GraduationCap, Route } from 'lucide-react';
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
      className="border-b py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Editorial Column */}
          <div className="lg:col-span-5">
            <Reveal className="lg:sticky lg:top-24">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-700 dark:text-cyan-400">
                01 // About
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Engineering Focus &amp; Academic Path
              </h2>
              <p className="mt-5 text-base leading-relaxed text-slate-700 dark:text-slate-200">
                {personal.about}
              </p>

              {objectives.length > 0 && (
                <div className="mt-6 space-y-2.5">
                  <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Current Objectives
                  </div>
                  <ul className="space-y-2">
                    {objectives.map((goal) => (
                      <li
                        key={goal}
                        className="editorial-inset flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200"
                      >
                        <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-cyan-400" />
                        <span>{goal}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Reveal>
          </div>

          {/* Right Split-Screen Editorial Details & Education */}
          <div className="space-y-6 lg:col-span-7">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {personal.aboutSecondary && (
                <Reveal delay={50}>
                  <div
                    onMouseMove={handleSpotlightMove}
                    onMouseLeave={handleSpotlightLeave}
                    className="editorial-panel spotlight-card h-full rounded-2xl p-6"
                  >
                    <div className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-cyan-300">
                      <Crosshair className="h-4 w-4" />
                      <span>Development Focus</span>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {personal.aboutSecondary}
                    </p>
                  </div>
                </Reveal>
              )}

              {personal.learningJourney && (
                <Reveal delay={100}>
                  <div
                    onMouseMove={handleSpotlightMove}
                    onMouseLeave={handleSpotlightLeave}
                    className="editorial-panel spotlight-card h-full rounded-2xl p-6"
                  >
                    <div className="mb-3 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-blue-400">
                      <Route className="h-4 w-4" />
                      <span>Learning Journey</span>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {personal.learningJourney}
                    </p>
                  </div>
                </Reveal>
              )}
            </div>

            <Reveal delay={140}>
              <div className="editorial-panel editorial-frame rounded-2xl p-6">
                <div className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-cyan-400">
                  <GraduationCap className="h-4 w-4" />
                  <span>Education</span>
                </div>

                <div className="space-y-3.5">
                  {publishedEducation.map((edu) => (
                    <div
                      key={`${edu.institution}-${edu.startYear}`}
                      className="editorial-inset rounded-xl p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100 sm:text-base">
                          {edu.degree}
                        </h3>
                        <span className="rounded-md border border-blue-600/25 bg-blue-600/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-blue-700 dark:border-cyan-400/25 dark:bg-cyan-400/10 dark:text-cyan-300">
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
          </div>
        </div>
      </div>
    </section>
  );
}
