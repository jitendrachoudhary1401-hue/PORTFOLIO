import { useEffect, useState } from 'react';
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
    <div className="relative min-h-screen bg-[#090B10] font-sans text-slate-100 antialiased">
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
      </div>
    </div>
  );
}
