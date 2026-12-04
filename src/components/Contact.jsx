import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail, Radio, Send } from 'lucide-react';
import Reveal from './Reveal';
import { handleMagneticLeave, handleMagneticMove, handleSpotlightMove } from '../utils/spotlight';

const WEB3FORMS_ACCESS_KEY = 'e50b96a7-c580-4afb-938d-0654d3a5af56';

export default function Contact({ socials }) {
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const email = socials?.email || 'jitendrachoudhary1401@gmail.com';
  const github = socials?.github || 'https://github.com/jitendrachoudhary1401-hue';
  const linkedin = socials?.linkedin || 'https://www.linkedin.com/in/jitendra-choudhary-dev';

  const handleCopyEmail = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setSubmitting(true);
    setStatus({ type: '', message: '' });

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: new FormData(form),
      });
      const result = await response.json();

      if (response.ok && result.success) {
        setStatus({
          type: 'success',
          message: "✓ Transmission received! I'll respond shortly.",
        });
        form.reset();
      } else {
        throw new Error(result.message || 'Submission failed');
      }
    } catch (error) {
      setStatus({
        type: 'error',
        message: 'Transmission failed. Please email me directly or try again.',
      });
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div
            data-tilt="off"
            onMouseMove={handleSpotlightMove}
            className="hud-panel hud-corners spotlight-card grid grid-cols-1 gap-10 rounded-2xl p-6 sm:p-10 lg:grid-cols-12"
          >
            {/* Left: Communication Terminal Form */}
            <div className="space-y-6 lg:col-span-7">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-blue-700 dark:text-sky-400">
                  <Radio className="h-3.5 w-3.5 animate-pulse" />
                  <span>05 // COMMUNICATION TERMINAL</span>
                </div>
                <h2 className="mt-1 font-hud text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  Establish Direct Uplink
                </h2>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Open to Software Engineering, Backend, and Full-Stack opportunities, hackathon builds, or technical collaborations.
                </p>
              </div>

              <form id="contact-form" onSubmit={handleSubmit} className="space-y-4">
                <input type="hidden" name="access_key" value={WEB3FORMS_ACCESS_KEY} />
                <input type="hidden" name="subject" value="New Portfolio Inquiry - JITENDRA.exe" />
                <input type="checkbox" name="botcheck" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      required
                      placeholder="Your Name"
                      className="hud-inset w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-sky-400 dark:focus:ring-sky-400"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      required
                      placeholder="you@company.com"
                      className="hud-inset w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-sky-400 dark:focus:ring-sky-400"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    placeholder="Transmit details about the role, project, or collaboration..."
                    className="hud-inset w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-sky-400 dark:focus:ring-sky-400"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    onMouseMove={handleMagneticMove}
                    onMouseLeave={handleMagneticLeave}
                    className="btn-shimmer inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white shadow-[0_10px_28px_-6px_rgba(37,99,235,0.55)] transition-all duration-200 hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{submitting ? 'Transmitting...' : 'Send Message'}</span>
                  </button>

                  {status.message && (
                    <p
                      id="form-status"
                      role="status"
                      className={`font-mono text-xs font-medium ${
                        status.type === 'success'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {status.message}
                    </p>
                  )}
                </div>
              </form>
            </div>

            {/* Right: Direct Encrypted Channels */}
            <div className="flex flex-col justify-center space-y-3.5 lg:col-span-5">
              <div className="hud-inset group flex items-center justify-between gap-2 rounded-xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/60">
                <a href={`mailto:${email}`} className="flex min-w-0 flex-1 items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-600/25 bg-blue-600/10 text-blue-700 transition-transform duration-200 group-hover:scale-105 dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-sky-300">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                      Direct Email
                    </div>
                    <div className="truncate font-mono text-xs text-slate-600 dark:text-slate-400">
                      {email}
                    </div>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="hud-panel inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-[11px] font-semibold text-slate-700 transition-colors hover:text-blue-700 dark:text-slate-300 dark:hover:text-sky-300"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className="hud-inset group flex items-center justify-between rounded-xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/60"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-600/25 bg-blue-600/10 text-slate-800 transition-transform duration-200 group-hover:scale-105 dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-slate-200">
                    <Github className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                      GitHub
                    </div>
                    <div className="truncate font-mono text-xs text-slate-600 dark:text-slate-400">
                      {github.replace(/^https?:\/\//, '')}
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-sky-400" />
              </a>

              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hud-inset group flex items-center justify-between rounded-xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/60"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-600/25 bg-blue-600/10 text-blue-700 transition-transform duration-200 group-hover:scale-105 dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-sky-300">
                    <Linkedin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                      LinkedIn
                    </div>
                    <div className="truncate font-mono text-xs text-slate-600 dark:text-slate-400">
                      {linkedin.replace(/^https?:\/\/(www\.)?/, '')}
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-sky-400" />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
