import { useEffect } from 'react';
import { ExternalLink, FileText, X } from 'lucide-react';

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

  const targetUrl = encodeURI(certificate.fileUrl || certificate.imageUrl || '');
  const isPdf = targetUrl.toLowerCase().endsWith('.pdf');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="animate-modal-in flex max-h-[92vh] w-full max-w-4xl flex-col space-y-4 rounded-2xl border border-slate-800 bg-[#11151E] p-4 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="min-w-0 pr-4">
            <h3
              id="cert-modal-title"
              className="truncate font-display text-sm font-bold text-slate-100 sm:text-base"
            >
              {certificate.title}
            </h3>
            <p className="truncate font-mono text-xs text-slate-400">
              {certificate.issuer} · {certificate.date}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex h-[56vh] max-h-[640px] w-full items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-slate-950 p-2 sm:h-[64vh]">
          {isPdf ? (
            <div className="flex h-full w-full flex-col">
              <iframe
                src={targetUrl}
                title={certificate.title}
                className="hidden h-full w-full rounded-lg border-0 bg-white sm:block"
              />
              {/* Clean Mobile Fallback since mobile browsers often fail inline PDF iframes */}
              <div className="flex h-full flex-col items-center justify-center space-y-3 p-6 text-center sm:hidden">
                <FileText className="h-10 w-10 text-blue-400" />
                <p className="text-sm font-medium text-slate-200">
                  PDF preview opens directly on mobile devices.
                </p>
                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 font-mono text-xs font-semibold text-white"
                >
                  <span>Open PDF Document</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ) : (
            <img
              src={targetUrl}
              alt={certificate.title}
              className="max-h-full max-w-full rounded-lg object-contain"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 font-mono text-xs">
          <span className="text-slate-400">
            {certificate.badge || 'Credential'} · Verified Record
          </span>
          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-blue-500"
          >
            <span>Open Direct File</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
