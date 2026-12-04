import { ArrowRight, Download, Github, Linkedin, Terminal } from 'lucide-react';
import ParticlePortrait from './ParticlePortrait';

export default function Hero({ personal, profile, stats, resume, socials }) {
  const resumeHref = encodeURI(resume?.fileUrl || '/images/Jitendra Choudhary - Resume.pdf');

  return (
    <section id="top" className="border-b border-slate-800/70 py-14 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Positioning, Pitch, CTAs, Proof Strip */}
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-md border border-blue-500/25 bg-blue-500/10 px-3 py-1 font-mono text-xs text-blue-300">
              <Terminal className="h-3.5 w-3.5" />
              <span>{personal.role}</span>
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-100 sm:text-5xl lg:text-[3.1rem] lg:leading-[1.08]">
                {personal.headline || 'Backend & Full-Stack Developer'}
                <span className="block text-blue-400">
                  {personal.subheadline || 'Computer Engineering Student'}
                </span>
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {personal.heroIntro}
              </p>
            </div>

            {/* Direct Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
              >
                <span>View Projects</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href={resumeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white"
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
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-slate-400 transition-colors hover:border-slate-600 hover:text-white"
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
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-slate-400 transition-colors hover:border-slate-600 hover:text-white"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Credible Proof Strip */}
            <div className="grid grid-cols-1 gap-3 border-t border-slate-800/80 pt-6 sm:grid-cols-3">
              {(stats || []).map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-800/90 bg-[#11151E] p-3.5"
                >
                  <div className="font-display text-xl font-bold text-slate-100">{item.value}</div>
                  <div className="mt-0.5 text-xs font-semibold text-blue-400">{item.label}</div>
                  {item.detail && (
                    <div className="mt-1 font-mono text-[11px] text-slate-400">{item.detail}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right: Lightweight Non-Blocking Particle Portrait */}
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-sm rounded-2xl border border-slate-800 bg-[#11151E] p-3 shadow-2xl">
              <ParticlePortrait
                src={profile?.photoUrl || '/images/profile.jpeg'}
                alt={`${personal.name} portrait`}
                className="aspect-[4/4.6] w-full rounded-xl border border-slate-800/80"
              />
              <div className="mt-3 flex items-center justify-between px-1 font-mono text-xs text-slate-400">
                <span>{personal.name}</span>
                <span className="text-slate-500">{personal.location || 'India'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
