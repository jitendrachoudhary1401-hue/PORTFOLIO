import { Award, ExternalLink, FileText } from 'lucide-react';
import Reveal from './Reveal';

export default function Achievements({ certificates, onSelectCertificate }) {
  const items = (certificates || [])
    .filter((c) => c.isPublished !== false)
    .sort((a, b) => (Number(a.order) || 999) - (Number(b.order) || 999));

  return (
    <section id="achievements" className="border-b border-slate-800/70 py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-400">
              04 // Achievements &amp; Credentials
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
              Ranked Wins, Hackathons &amp; Credentials
            </h2>
          </div>
          <p className="max-w-md text-xs text-slate-400 sm:text-sm">
            Ordered by signal—ranked competition placements and hackathon builds first.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((cert, idx) => {
            const targetUrl = cert.fileUrl || cert.imageUrl || '';
            const isPdf = targetUrl.toLowerCase().endsWith('.pdf');
            const isHighSignal = cert.tier === 'high';

            return (
              <Reveal key={cert.id || cert.title} delay={idx * 65}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-800 bg-[#11151E]/90 p-5 transition-all duration-200 hover:-translate-y-1 hover:border-blue-500/45 hover:shadow-[0_14px_34px_-12px_rgba(59,130,246,0.28)]">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-semibold uppercase ${
                          isHighSignal
                            ? 'border border-amber-500/30 bg-amber-500/10 text-amber-300'
                            : 'border border-slate-700 bg-slate-900 text-slate-400'
                        }`}
                      >
                        {isHighSignal && <Award className="h-3 w-3" />}
                        <span>{cert.badge || 'CREDENTIAL'}</span>
                      </span>
                      <span className="text-slate-400">{cert.date}</span>
                    </div>

                    {cert.imageUrl ? (
                      <button
                        type="button"
                        onClick={() => onSelectCertificate(cert)}
                        className="group relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-left focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <img
                          src={encodeURI(cert.imageUrl)}
                          alt={cert.title}
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectCertificate(cert)}
                        className="flex aspect-[16/10] w-full flex-col items-center justify-center rounded-xl border border-slate-800 bg-[#0B0E14]/90 p-4 text-center transition-colors hover:border-blue-500/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <FileText className="mb-2 h-8 w-8 text-blue-400" />
                        <span className="font-mono text-xs font-medium text-slate-200">
                          {isPdf ? 'Official PDF Credential' : 'Digital Record'}
                        </span>
                        <span className="mt-0.5 font-mono text-[10px] text-slate-500">
                          Click to inspect
                        </span>
                      </button>
                    )}

                    <div>
                      <h3 className="font-display text-base font-bold leading-snug text-slate-100">
                        {cert.title}
                      </h3>
                      <div className="mt-1 font-mono text-xs font-medium text-blue-400">
                        {cert.issuer}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-slate-400">
                        {cert.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-slate-800/80 pt-3">
                    <button
                      type="button"
                      onClick={() => onSelectCertificate(cert)}
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-blue-400 transition-colors hover:text-blue-300"
                    >
                      <span>Preview Credential</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
