import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';

export default function CertificateModal({ certificate, onClose }) {
  useEffect(() => {
    if (!certificate) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [certificate, onClose]);

  if (!certificate) return null;

  const targetUrl = encodeURI(certificate.imageUrl || certificate.fileUrl || '');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
    >
      <div className="editorial-panel editorial-frame animate-modal-in flex max-h-[92vh] w-full max-w-4xl flex-col space-y-4 rounded-2xl p-4 shadow-2xl sm:p-6">
        <div
          style={{ borderColor: 'var(--border-subtle)' }}
          className="flex items-center justify-between border-b pb-3"
        >
          <div className="min-w-0 pr-4">
            <h3
              id="cert-modal-title"
              className="truncate font-display text-sm font-bold text-slate-900 dark:text-slate-100 sm:text-base"
            >
              {certificate.title}
            </h3>
            <p className="truncate font-mono text-xs text-slate-600 dark:text-slate-400">
              {certificate.issuer} · {certificate.date}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="editorial-inset inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-700 transition-colors hover:text-blue-600 dark:text-slate-300 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="editorial-inset flex h-[56vh] max-h-[640px] w-full items-center justify-center overflow-hidden rounded-xl p-2 sm:h-[64vh]">
          <img
            src={targetUrl}
            alt={certificate.title}
            className="max-h-full max-w-full rounded-lg object-contain"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 font-mono text-xs">
          <span className="text-slate-600 dark:text-slate-400">
            {certificate.badge || 'Credential'} · Verified Record
          </span>
          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-shimmer inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-blue-500 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300"
          >
            <span>Open Full Image</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
