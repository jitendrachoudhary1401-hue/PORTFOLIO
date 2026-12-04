import { Activity, Database, Lock, ShieldCheck, TrendingUp } from 'lucide-react';

/**
 * Renders either the real project screenshot thumbnail or a crisp dual-theme
 * architectural schematic visual for backend/ML projects without image thumbnails.
 */
export default function MissionVisual({ project, className = '' }) {
  if (project.thumbnailUrl) {
    return (
      <div
        className={`relative aspect-video overflow-hidden rounded-xl border border-blue-600/20 bg-slate-100 dark:border-sky-400/20 dark:bg-slate-950 ${className}`}
      >
        <img
          src={encodeURI(project.thumbnailUrl)}
          alt={project.title}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (project.visualType === 'epn') {
    return (
      <div
        className={`hud-inset relative flex aspect-video flex-col justify-between overflow-hidden rounded-xl p-4 ${className}`}
      >
        <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-wider text-blue-700 dark:text-sky-400">
          <span>SYSTEM SCHEMATIC // EPN BACKEND</span>
          <span className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-3 w-3" />
            RBAC + SHA-256
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 py-2 font-mono text-[10px]">
          <div className="rounded-lg border border-blue-600/25 bg-white/75 p-2.5 dark:border-sky-400/25 dark:bg-slate-900/75">
            <Activity className="mb-1 h-3.5 w-3.5 text-blue-600 dark:text-sky-400" />
            <div className="font-bold text-slate-900 dark:text-slate-100">Multi-Agent AI</div>
            <div className="mt-0.5 text-slate-500 dark:text-slate-400">Adaptive Plans</div>
          </div>
          <div className="rounded-lg border border-indigo-600/25 bg-white/75 p-2.5 dark:border-violet-400/25 dark:bg-slate-900/75">
            <Lock className="mb-1 h-3.5 w-3.5 text-indigo-600 dark:text-violet-400" />
            <div className="font-bold text-slate-900 dark:text-slate-100">Circuit Breaker</div>
            <div className="mt-0.5 text-slate-500 dark:text-slate-400">60s / 5 Failures</div>
          </div>
          <div className="rounded-lg border border-sky-600/25 bg-white/75 p-2.5 dark:border-cyan-400/25 dark:bg-slate-900/75">
            <Database className="mb-1 h-3.5 w-3.5 text-sky-600 dark:text-cyan-400" />
            <div className="font-bold text-slate-900 dark:text-slate-100">Hash Ledger</div>
            <div className="mt-0.5 text-slate-500 dark:text-slate-400">PostgreSQL Chain</div>
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400">
          <span>Node.js · Express · PostgreSQL</span>
          <span className="text-blue-700 dark:text-sky-300">Tamper-Evident Audit</span>
        </div>
      </div>
    );
  }

  // Default schematic for Navi Mumbai House Price Prediction
  return (
    <div
      className={`hud-inset relative flex aspect-video flex-col justify-between overflow-hidden rounded-xl p-4 ${className}`}
    >
      <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-wider text-blue-700 dark:text-sky-400">
        <span>ML PIPELINE // VALUATION MODEL</span>
        <span className="inline-flex items-center gap-1 rounded border border-blue-500/30 bg-blue-500/10 px-1.5 py-0.5 text-blue-700 dark:text-sky-300">
          <TrendingUp className="h-3 w-3" />
          2,500 Records
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 py-2 font-mono text-[10px]">
        <div className="rounded-lg border border-blue-600/25 bg-white/75 p-2.5 dark:border-sky-400/25 dark:bg-slate-900/75">
          <div className="text-[9px] text-slate-500 dark:text-slate-400">PREPROCESS</div>
          <div className="mt-0.5 font-bold text-slate-900 dark:text-slate-100">Pandas</div>
          <div className="mt-0.5 text-slate-500 dark:text-slate-400">ColumnTransformer</div>
        </div>
        <div className="rounded-lg border border-indigo-600/25 bg-white/75 p-2.5 dark:border-violet-400/25 dark:bg-slate-900/75">
          <div className="text-[9px] text-slate-500 dark:text-slate-400">ESTIMATOR</div>
          <div className="mt-0.5 font-bold text-slate-900 dark:text-slate-100">RandomForest</div>
          <div className="mt-0.5 text-slate-500 dark:text-slate-400">Regressor (joblib)</div>
        </div>
        <div className="rounded-lg border border-sky-600/25 bg-white/75 p-2.5 dark:border-cyan-400/25 dark:bg-slate-900/75">
          <div className="text-[9px] text-slate-500 dark:text-slate-400">SERVING</div>
          <div className="mt-0.5 font-bold text-slate-900 dark:text-slate-100">FastAPI</div>
          <div className="mt-0.5 text-slate-500 dark:text-slate-400">+ Next.js UI</div>
        </div>
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400">
        <span>Scikit-Learn · FastAPI · Next.js</span>
        <span className="text-blue-700 dark:text-sky-300">Navi Mumbai Real Estate</span>
      </div>
    </div>
  );
}
