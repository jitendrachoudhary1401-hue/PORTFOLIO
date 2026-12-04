import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail, Send } from 'lucide-react';
import Reveal from './Reveal';
import { handleSpotlightMove } from '../utils/spotlight';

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
          message: "✓ Message sent successfully! I'll get back to you.",
        });
        form.reset();
      } else {
        throw new Error(result.message || 'Submission failed');
      }
    } catch (error) {
      setStatus({
        type: 'error',
        message: 'Something went wrong. Please email me directly or try again.',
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
            className="spotlight-card grid grid-cols-1 gap-10 rounded-2xl border border-slate-800 bg-[#11151E]/90 p-6 transition-colors duration-200 hover:border-blue-500/35 sm:p-10 lg:grid-cols-12"
          >
            {/* Left: Inquiry Form */}
            <div className="space-y-6 lg:col-span-7">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-400">
                  05 // Contact
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
                  Open for SWE &amp; Backend Internships
                </h2>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-400">
                  Have a backend/full-stack role, hackathon collaboration, or project inquiry? Send a message directly below.
                </p>
              </div>

              <form id="contact-form" onSubmit={handleSubmit} className="space-y-3.5">
                <input type="hidden" name="access_key" value={WEB3FORMS_ACCESS_KEY} />
                <input type="hidden" name="subject" value="New Portfolio Inquiry - JITU.DEV" />
                <input type="checkbox" name="botcheck" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="mb-1.5 block font-mono text-[11px] uppercase text-slate-400">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      required
                      placeholder="Your Name"
                      className="w-full rounded-lg border border-slate-700 bg-[#090B10] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="mb-1.5 block font-mono text-[11px] uppercase text-slate-400">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      required
                      placeholder="you@company.com"
                      className="w-full rounded-lg border border-slate-700 bg-[#090B10] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block font-mono text-[11px] uppercase text-slate-400">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    placeholder="Tell me about the role, team, or problem you're working on..."
                    className="w-full rounded-lg border border-slate-700 bg-[#090B10] px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition-colors focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-shimmer inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-500 hover:shadow-[0_10px_28px_-6px_rgba(37,99,235,0.65)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
                  </button>

                  {status.message && (
                    <p
                      id="form-status"
                      role="status"
                      className={`font-mono text-xs ${
                        status.type === 'success' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {status.message}
                    </p>
                  )}
                </div>
              </form>
            </div>

            {/* Right: Direct Channels with Copy Email */}
            <div className="flex flex-col justify-center space-y-3 lg:col-span-5">
              <div className="group flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0B0E14] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/50 hover:shadow-[0_10px_28px_-12px_rgba(59,130,246,0.3)]">
                <a href={`mailto:${email}`} className="flex min-w-0 flex-1 items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-blue-400 transition-transform duration-200 group-hover:scale-105">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-100">Email</div>
                    <div className="truncate font-mono text-xs text-slate-400">{email}</div>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-[11px] text-slate-300 transition-colors hover:border-blue-500/50 hover:text-white"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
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
                className="group flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B0E14] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/50 hover:shadow-[0_10px_28px_-12px_rgba(59,130,246,0.3)]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-200 transition-transform duration-200 group-hover:scale-105">
                    <Github className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-100">GitHub</div>
                    <div className="truncate font-mono text-xs text-slate-400">
                      {github.replace(/^https?:\/\//, '')}
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-400" />
              </a>

              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B0E14] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/50 hover:shadow-[0_10px_28px_-12px_rgba(59,130,246,0.3)]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-blue-400 transition-transform duration-200 group-hover:scale-105">
                    <Linkedin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-100">LinkedIn</div>
                    <div className="truncate font-mono text-xs text-slate-400">
                      {linkedin.replace(/^https?:\/\/(www\.)?/, '')}
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-400" />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
