import { GraduationCap } from 'lucide-react';
import Reveal from './Reveal';
import { handleSpotlightLeave, handleSpotlightMove } from '../utils/spotlight';

export default function About({ personal, education }) {
  const publishedEducation = (education || [])
    .filter((e) => e.isPublished !== false)
    .sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));

  return (
    <section id="about" className="border-b border-slate-800/70 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* About Summary */}
          <div className="space-y-4 lg:col-span-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-400">
              01 // About
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
              Engineering Focus &amp; Background
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              {personal.about}
            </p>
            {personal.aboutSecondary && (
              <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
                {personal.aboutSecondary}
              </p>
            )}
          </div>

          {/* Compact Education List */}
          <div className="space-y-4 lg:col-span-6">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-slate-400">
              <GraduationCap className="h-4 w-4 text-blue-400" />
              <span>Education</span>
            </div>
            <div className="space-y-3">
              {publishedEducation.map((edu) => (
                <div
                  key={`${edu.institution}-${edu.startYear}`}
                  onMouseMove={handleSpotlightMove}
                  onMouseLeave={handleSpotlightLeave}
                  className="spotlight-card rounded-xl border border-slate-800 bg-[#11151E]/90 p-4 hover:border-blue-500/40 hover:shadow-[0_10px_28px_-12px_rgba(59,130,246,0.28)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-slate-100 sm:text-base">
                      {edu.degree}
                    </h3>
                    <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-blue-300">
                      {edu.startYear} — {edu.endYear}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-300">
                    {edu.institution}
                    {edu.specialization ? ` · ${edu.specialization}` : ''}
                  </div>
                  {edu.description && (
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">
                      {edu.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
