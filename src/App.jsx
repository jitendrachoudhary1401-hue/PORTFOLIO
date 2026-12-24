import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp } from 'lucide-react';
import defaultPortfolio from './data/defaultPortfolio';
import { useTheme } from './context/ThemeContext';
import IntroLoader from './components/IntroLoader';
import ParticleBackground from './components/ParticleBackground';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import MissionModal from './components/MissionModal';
import Skills from './components/Skills';
import Achievements from './components/Achievements';
import CertificateModal from './components/CertificateModal';
import Contact from './components/Contact';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const { theme } = useTheme();
  const [data, setData] = useState(defaultPortfolio);
  const [dataReady, setDataReady] = useState(false);
  const [selectedCert, setSelectedCert] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [introReady, setIntroReady] = useState(false);

  const appRef = useRef(null);
  const handleIntroComplete = useCallback(() => {
    setIntroReady(true);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  // Global scroll-linked background parallax & electric-blue/cyan section seam sweeps
  useEffect(() => {
    if (!introReady || !appRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.to('[data-bg-grid]', {
        y: -56,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.1,
        },
      });

      gsap.to('[data-bg-orb-a]', {
        y: 140,
        x: 45,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.4,
        },
      });

      gsap.to('[data-bg-orb-b]', {
        y: -160,
        x: -50,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.5,
        },
      });

      gsap.utils.toArray('[data-section-seam]').forEach((seam) => {
        gsap.fromTo(
          seam,
          { scaleX: 0.18, opacity: 0.2 },
          {
            scaleX: 1,
            opacity: 0.95,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: seam,
              start: 'top 92%',
              end: 'top 52%',
              scrub: 0.8,
            },
          }
        );
      });
    }, appRef);

    return () => ctx.revert();
  }, [introReady]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 450);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/data/portfolio.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((remote) => {
        if (active && remote && remote.personal) {
          setData(remote);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setDataReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const personal = data.personal || {};
  const socials = data.socials || {};
  const isDark = theme === 'dark';

  return (
    <div ref={appRef} className="relative min-h-screen overflow-x-clip font-sans transition-colors duration-300">
      <IntroLoader
        logoSrc="/images/jc-logo.jpg"
        photoSrc={data.profile?.photoUrl || '/images/profile-cutout.webp'}
        name={personal.name || 'Jitendra Choudhary'}
        title={personal.role || 'Backend & Full-Stack Developer · AI/ML Engineering'}
        bio={personal.heroIntro}
        location={personal.location || 'Navi Mumbai, India'}
        dataReady={dataReady}
        onComplete={handleIntroComplete}
      />

      {/* Architectural Grid Layer with Subtle Scroll Parallax */}
      <div
        aria-hidden="true"
        data-bg-grid
        className="editorial-grid pointer-events-none fixed inset-0 -bottom-16 z-0 will-change-transform"
      />

      {/* Scroll-Linked Layered Atmospheric Lighting */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          data-bg-orb-a
          className={`animate-aurora-a absolute -left-36 -top-36 h-[34rem] w-[34rem] rounded-full blur-[125px] transition-colors duration-500 will-change-transform ${
            isDark ? 'bg-blue-600/18' : 'bg-blue-400/20'
          }`}
        />
        <div
          data-bg-orb-b
          className={`animate-aurora-b absolute -bottom-40 right-[-8%] h-[36rem] w-[36rem] rounded-full blur-[135px] transition-colors duration-500 will-change-transform ${
            isDark ? 'bg-cyan-500/14' : 'bg-cyan-400/18'
          }`}
        />
      </div>

      <ParticleBackground />

      <div className="relative z-10">
        <Navbar
          name={personal.name}
          availability={personal.availability}
          resumeUrl={data.resume?.fileUrl}
        />

        <main>
          <Hero
            personal={personal}
            profile={data.profile}
            stats={data.stats}
            resume={data.resume}
            socials={socials}
            ready={introReady}
          />
          <div aria-hidden="true" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div
              data-section-seam
              className="h-[1px] w-full origin-center bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent"
            />
          </div>
          <About personal={personal} education={data.education} />
          <div aria-hidden="true" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div
              data-section-seam
              className="h-[1px] w-full origin-center bg-gradient-to-r from-transparent via-blue-500/70 to-transparent"
            />
          </div>
          <Projects
            projects={data.projects}
            onSelectProject={setSelectedProject}
          />
          <div aria-hidden="true" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div
              data-section-seam
              className="h-[1px] w-full origin-center bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent"
            />
          </div>
          <Skills skills={data.skills} />
          <div aria-hidden="true" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div
              data-section-seam
              className="h-[1px] w-full origin-center bg-gradient-to-r from-transparent via-blue-500/70 to-transparent"
            />
          </div>
          <Achievements
            certificates={data.certificates}
            onSelectCertificate={setSelectedCert}
          />
          <div aria-hidden="true" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div
              data-section-seam
              className="h-[1px] w-full origin-center bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent"
            />
          </div>
          <Contact socials={socials} />
        </main>

        <footer
          style={{ borderColor: 'var(--border-subtle)' }}
          className="border-t py-8"
        >
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 font-mono text-xs text-slate-600 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
            <div>
              <span className="font-display font-bold text-slate-900 dark:text-slate-100">
                {personal.name}
              </span>
              <span className="mx-2 opacity-50">·</span>
              <span>Backend &amp; Full-Stack Developer</span>
            </div>
            <div className="flex items-center gap-5">
              {socials.github && (
                <a
                  href={socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-blue-600 dark:hover:text-cyan-400"
                >
                  GitHub
                </a>
              )}
              {socials.linkedin && (
                <a
                  href={socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-blue-600 dark:hover:text-cyan-400"
                >
                  LinkedIn
                </a>
              )}
              <a
                href="#top"
                className="font-semibold text-blue-700 hover:underline dark:text-cyan-400"
              >
                Back to Top ↑
              </a>
              <span className="opacity-70">© {new Date().getFullYear()}</span>
            </div>
          </div>
        </footer>

        <MissionModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
        />

        <CertificateModal
          certificate={selectedCert}
          onClose={() => setSelectedCert(null)}
        />

        <a
          href="#top"
          aria-label="Scroll back to top"
          className={`editorial-panel fixed bottom-6 right-6 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full text-blue-700 shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-600 hover:text-white dark:text-cyan-300 dark:hover:bg-cyan-400 dark:hover:text-slate-950 ${
            showScrollTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
          }`}
        >
          <ArrowUp className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}
