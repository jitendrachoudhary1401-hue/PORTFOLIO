import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Compass, Crosshair, GraduationCap, MapPin, Route } from 'lucide-react';
import { handleSpotlightLeave, handleSpotlightMove } from '../utils/spotlight';

gsap.registerPlugin(ScrollTrigger);

export default function About({ personal, education }) {
  const sectionRef = useRef(null);

  const publishedEducation = (education || [])
    .filter((e) => e.isPublished !== false)
    .sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));

  const objectives = Array.isArray(personal.currentObjectives) ? personal.currentObjectives : [];

  useEffect(() => {
    if (typeof window === 'undefined' || !sectionRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const mm = gsap.matchMedia();

    const setupMotion = (xShift) => {
      // Opposite-direction coordinated split-screen entrance (reverses gently above viewport)
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 86%',
          toggleActions: 'play none none reverse',
        },
      });

      tl.fromTo(
        '[data-about-left]',
        { x: -xShift, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.78,
          ease: 'power3.out',
        }
      )
        .fromTo(
          '[data-about-image-reveal]',
          { clipPath: 'inset(0 100% 0 0)' },
          {
            clipPath: 'inset(0 0% 0 0)',
            duration: 0.9,
            ease: 'power3.out',
          },
          '<'
        )
        .fromTo(
          '[data-about-text-item]',
          { x: xShift, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.09,
            ease: 'power3.out',
          },
          '-=0.65'
        );

      // Scroll-linked subtle vertical image movement inside the split-screen frame
      gsap.fromTo(
        '[data-about-parallax-img]',
        { scale: 1.12, yPercent: -6 },
        {
          scale: 1.06,
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.95,
          },
        }
      );
    };

    mm.add('(min-width: 768px)', () => setupMotion(42));
    mm.add('(max-width: 767px)', () => setupMotion(20));

    return () => mm.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      style={{ borderColor: 'var(--border-subtle)' }}
      className="overflow-hidden border-b py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Split-Screen Editorial Grid: Image Left + Text & Education Right */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Side: Split-Screen Portrait Visual */}
          <div data-about-left className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="editorial-panel editorial-frame overflow-hidden rounded-2xl p-3.5">
              <div
                data-about-image-reveal
                className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-blue-600/20 bg-slate-100 dark:border-cyan-400/20 dark:bg-slate-950"
              >
                <img
                  data-about-parallax-img
                  src="/images/profile.jpeg"
                  alt={personal.name || 'Jitendra Choudhary'}
                  loading="lazy"
                  className="h-full w-full object-cover object-top will-change-transform"
                />
              </div>

              <div className="mt-3.5 flex items-center justify-between px-1 font-mono text-xs">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {personal.name}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400">
                  <MapPin className="h-3 w-3 text-blue-600 dark:text-cyan-400" />
                  {personal.location || 'Navi Mumbai, India'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Side: Preserved Biography, Focus, Journey, Objectives & Education */}
          <div className="space-y-6 lg:col-span-7">
            <div data-about-text-item>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-700 dark:text-cyan-400">
                01 // About
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Engineering Focus &amp; Academic Path
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-700 dark:text-slate-200">
                {personal.about}
              </p>
            </div>

            <div data-about-text-item className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {personal.aboutSecondary && (
                <div
                  onMouseMove={handleSpotlightMove}
                  onMouseLeave={handleSpotlightLeave}
                  className="editorial-panel spotlight-card h-full rounded-2xl p-5"
                >
                  <div className="mb-2.5 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-cyan-300">
                    <Crosshair className="h-4 w-4" />
                    <span>Development Focus</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {personal.aboutSecondary}
                  </p>
                </div>
              )}

              {personal.learningJourney && (
                <div
                  onMouseMove={handleSpotlightMove}
                  onMouseLeave={handleSpotlightLeave}
                  className="editorial-panel spotlight-card h-full rounded-2xl p-5"
                >
                  <div className="mb-2.5 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-blue-400">
                    <Route className="h-4 w-4" />
                    <span>Learning Journey</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {personal.learningJourney}
                  </p>
                </div>
              )}
            </div>

            {objectives.length > 0 && (
              <div data-about-text-item className="editorial-panel rounded-2xl p-5">
                <div className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-cyan-400">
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

            <div data-about-text-item className="editorial-panel editorial-frame rounded-2xl p-5 sm:p-6">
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
          </div>
        </div>
      </div>
    </section>
  );
}
