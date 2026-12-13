import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, Copy, Github, Linkedin, Mail, Send } from 'lucide-react';
import { handleMagneticLeave, handleMagneticMove, handleSpotlightMove } from '../utils/spotlight';

gsap.registerPlugin(ScrollTrigger);

const WEB3FORMS_ACCESS_KEY = 'e50b96a7-c580-4afb-938d-0654d3a5af56';

export default function Contact({ socials }) {
  const sectionRef = useRef(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const email = socials?.email || 'jitendrachoudhary1401@gmail.com';
  const github = socials?.github || 'https://github.com/jitendrachoudhary1401-hue';
  const linkedin = socials?.linkedin || 'https://www.linkedin.com/in/jitendra-choudhary-dev';

  useEffect(() => {
    if (typeof window === 'undefined' || !sectionRef.current) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const mm = gsap.matchMedia();

    const setupContactMotion = (shiftX) => {
      // Reversible oversized typography & contact panel reveal
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 88%',
          toggleActions: 'play none none reverse',
        },
      });

      tl.fromTo(
        '[data-contact-line]',
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.78,
          stagger: 0.12,
          ease: 'power4.out',
        }
      ).fromTo(
        '[data-contact-panel]',
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          ease: 'power3.out',
        },
        '-=0.45'
      );

      // Subtle scroll-linked closing background aura expansion + opposing line settle
      gsap.fromTo(
        '[data-contact-glow]',
        { scale: 0.85, opacity: 0.25 },
        {
          scale: 1.1,
          opacity: 0.9,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'center center',
            scrub: 1,
          },
        }
      );

      gsap.fromTo(
        '[data-contact-line-top]',
        { x: -shiftX },
        {
          x: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'top 40%',
            scrub: 0.9,
          },
        }
      );

      gsap.fromTo(
        '[data-contact-line-bottom]',
        { x: shiftX },
        {
          x: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'top 40%',
            scrub: 0.9,
          },
        }
      );
    };

    mm.add('(min-width: 768px)', () => setupContactMotion(22));
    mm.add('(max-width: 767px)', () => setupContactMotion(10));

    return () => mm.revert();
  }, []);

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
    <section id="contact" ref={sectionRef} className="relative overflow-hidden py-16 sm:py-24">
      {/* Subtle Scroll-Linked Ambient Background Halo */}
      <div
        aria-hidden="true"
        data-contact-glow
        className="pointer-events-none absolute left-1/2 top-10 -z-0 h-80 w-[min(90vw,46rem)] -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-600/12 via-cyan-400/14 to-blue-600/12 blur-[110px] will-change-transform"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Oversized Closing Typography */}
        <div className="mb-10 space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-700 dark:text-cyan-400">
            05 // Contact
          </p>
          <h2 className="font-display text-4xl font-bold uppercase leading-[0.94] tracking-tighter text-slate-900 dark:text-white sm:text-6xl lg:text-[5.25rem]">
            <span className="block overflow-hidden pb-1">
              <span data-contact-line data-contact-line-top className="inline-block will-change-transform">
                LET&apos;S BUILD
              </span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span
                data-contact-line
                data-contact-line-bottom
                className="gradient-text-animated inline-block will-change-transform"
              >
                RELIABLE SYSTEMS.
              </span>
            </span>
          </h2>
        </div>

        <div
          data-contact-panel
          data-tilt="off"
          onMouseMove={handleSpotlightMove}
          className="editorial-panel editorial-frame spotlight-card grid grid-cols-1 gap-10 rounded-2xl p-6 sm:p-10 lg:grid-cols-12"
        >
          {/* Left: Contact Form */}
          <div className="space-y-6 lg:col-span-7">
            <p className="max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              Open to Software Engineering, Backend, and Full-Stack internships, hackathon collaborations, or technical inquiries.
            </p>

            <form id="contact-form" onSubmit={handleSubmit} className="space-y-4">
              <input type="hidden" name="access_key" value={WEB3FORMS_ACCESS_KEY} />
              <input type="hidden" name="subject" value="New Portfolio Inquiry - Jitendra Choudhary" />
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
                    className="editorial-inset w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-cyan-400 dark:focus:ring-cyan-400"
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
                    className="editorial-inset w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-cyan-400 dark:focus:ring-cyan-400"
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
                  placeholder="Share details about the role, project, or collaboration..."
                  className="editorial-inset w-full rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-cyan-400 dark:focus:ring-cyan-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  onMouseMove={handleMagneticMove}
                  onMouseLeave={handleMagneticLeave}
                  className="btn-shimmer inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white shadow-[0_12px_28px_-8px_rgba(37,99,235,0.55)] transition-all duration-200 hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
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

          {/* Right: Direct Contact Channels */}
          <div className="flex flex-col justify-center space-y-3.5 lg:col-span-5">
            <div className="editorial-inset group flex items-center justify-between gap-2 rounded-xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/60">
              <a href={`mailto:${email}`} className="flex min-w-0 flex-1 items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-600/20 bg-blue-600/10 text-blue-700 transition-transform duration-200 group-hover:scale-105 dark:border-cyan-400/25 dark:bg-cyan-400/10 dark:text-cyan-300">
                  <Mail className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                    Email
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
                className="editorial-panel inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-[11px] font-semibold text-slate-700 transition-colors hover:text-blue-700 dark:text-slate-300 dark:hover:text-cyan-300"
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
              className="editorial-inset group flex items-center justify-between rounded-xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/60"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-600/20 bg-blue-600/10 text-slate-800 transition-transform duration-200 group-hover:scale-105 dark:border-cyan-400/25 dark:bg-cyan-400/10 dark:text-slate-200">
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
              <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-cyan-400" />
            </a>

            <a
              href={linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-inset group flex items-center justify-between rounded-xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/60"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-600/20 bg-blue-600/10 text-blue-700 transition-transform duration-200 group-hover:scale-105 dark:border-cyan-400/25 dark:bg-cyan-400/10 dark:text-cyan-300">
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
              <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-cyan-400" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
