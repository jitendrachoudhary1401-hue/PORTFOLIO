import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import defaultPortfolio from './data/defaultPortfolio';
import ParticleBackground from './components/ParticleBackground';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Achievements from './components/Achievements';
import CertificateModal from './components/CertificateModal';
import Contact from './components/Contact';

export default function App() {
  const [data, setData] = useState(defaultPortfolio);
  const [selectedCert, setSelectedCert] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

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
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const personal = data.personal || {};
  const socials = data.socials || {};

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#090B10] font-sans text-slate-100 antialiased">
      {/* Ambient Drifting Aurora Glow Orbs */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="animate-aurora-a absolute -left-36 -top-36 h-[32rem] w-[32rem] rounded-full bg-blue-600/12 blur-[120px]" />
        <div className="animate-aurora-b absolute -bottom-40 right-[-8%] h-[34rem] w-[34rem] rounded-full bg-sky-500/10 blur-[130px]" />
      </div>
      <ParticleBackground />
      <div className="relative z-10">
        <Navbar
        name={personal.name || 'Jitendra Choudhary'}
        resumeUrl={data.resume?.fileUrl}
        availability={personal.availability}
      />

      <main>
        <Hero
          personal={personal}
          profile={data.profile}
          stats={data.stats}
          resume={data.resume}
          socials={socials}
        />
        <About personal={personal} education={data.education} />
        <Projects projects={data.projects} />
        <Skills skills={data.skills} />
        <Achievements
          certificates={data.certificates}
          onSelectCertificate={setSelectedCert}
        />
        <Contact socials={socials} />
      </main>

      <footer className="border-t border-slate-800/80 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 font-mono text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <div>
            <span className="font-semibold text-slate-200">{personal.name}</span>
            <span className="mx-2 text-slate-600">·</span>
            <span>Backend &amp; Full-Stack Developer</span>
          </div>
          <div className="flex items-center gap-5">
            {socials.github && (
              <a
                href={socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-blue-400"
              >
                GitHub
              </a>
            )}
            {socials.linkedin && (
              <a
                href={socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-blue-400"
              >
                LinkedIn
              </a>
            )}
            <a href="#top" className="text-blue-400 hover:underline">
              Back to Top ↑
            </a>
            <span className="text-slate-500">© {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>

      <CertificateModal
        certificate={selectedCert}
        onClose={() => setSelectedCert(null)}
      />

      <a
        href="#top"
        aria-label="Scroll back to top"
        className={`fixed bottom-6 right-6 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-700 bg-[#11151E]/90 text-blue-400 shadow-lg backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-500 hover:bg-blue-600 hover:text-white ${
          showScrollTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <ArrowUp className="h-4 w-4" />
      </a>
      </div>
    </div>
  );
}
