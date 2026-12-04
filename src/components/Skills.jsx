import { useState } from 'react';
import {
  BrainCircuit,
  Code2,
  Cpu,
  Database,
  Layout,
  Server,
  Sparkles,
  Wrench,
} from 'lucide-react';
import Reveal from './Reveal';
import { handleSpotlightLeave, handleSpotlightMove } from '../utils/spotlight';

const BRANCH_ICONS = {
  'Programming Languages': Code2,
  'Frontend Development': Layout,
  'Backend Development': Server,
  'AI / Machine Learning': BrainCircuit,
  Databases: Database,
  'Developer Tools': Wrench,
};

export default function Skills({ skills }) {
  const groups = Array.isArray(skills) ? skills : [];
  const [activeBranchId, setActiveBranchId] = useState(groups[0]?.id || 'branch_languages');
  const [selectedNode, setSelectedNode] = useState(() => {
    const firstGroup = groups[0];
    const firstItem = firstGroup?.items?.[0];
    return firstItem ? { ...firstItem, category: firstGroup.category } : null;
  });

  const handleSelectNode = (group, item) => {
    setActiveBranchId(group.id || group.category);
    setSelectedNode({ ...item, category: group.category });
  };

  return (
    <section
      id="skills"
      style={{ borderColor: 'var(--border-subtle)' }}
      className="border-b py-14 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-700 dark:text-sky-400">
              03 // RPG SKILL TREE
            </p>
            <h2 className="mt-1 font-hud text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Branching Engineering Capabilities
            </h2>
          </div>
          <p className="max-w-md text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
            Select or hover any skill node to inspect real shipped systems where each technology is applied.
          </p>
        </Reveal>

        {/* Central Skill Core + SVG Energy Conduits (Desktop) */}
        <Reveal delay={40} className="mb-6">
          <div className="hud-panel hud-corners rounded-2xl p-4 sm:p-5">
            <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-600/35 bg-blue-600/15 text-blue-700 dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-300">
                  <Cpu className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-blue-700 dark:text-sky-400">
                    NODE INSPECTOR // ACTIVE SELECTION
                  </div>
                  <div className="font-hud text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                    {selectedNode ? `${selectedNode.category} → ${selectedNode.name}` : 'Select a Skill Node'}
                  </div>
                </div>
              </div>

              <div className="hud-inset flex w-full items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-xs text-slate-700 dark:text-slate-200 md:w-auto md:max-w-md">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-sky-400" />
                <span className="truncate sm:whitespace-normal">
                  {selectedNode?.evidence || 'Click any node below to inspect production project usage.'}
                </span>
              </div>
            </div>

            {/* Branch Quick-Focus Selector & Animated Energy Lines */}
            <div className="relative mt-5 hidden lg:block" aria-hidden="true">
              <svg viewBox="0 0 1000 54" className="h-12 w-full overflow-visible">
                <line
                  x1="500"
                  y1="0"
                  x2="500"
                  y2="24"
                  stroke="var(--accent-primary)"
                  strokeWidth="2"
                  strokeOpacity="0.45"
                />
                <line
                  x1="83"
                  y1="24"
                  x2="917"
                  y2="24"
                  stroke="var(--accent-primary)"
                  strokeWidth="1.5"
                  strokeOpacity="0.35"
                  className="animate-energy-dash"
                />
                {[83, 250, 417, 583, 750, 917].map((x, i) => {
                  const grp = groups[i];
                  const isActive = grp && (activeBranchId === grp.id || activeBranchId === grp.category);
                  return (
                    <g key={x}>
                      <line
                        x1={x}
                        y1="24"
                        x2={x}
                        y2="52"
                        stroke={isActive ? 'var(--accent-primary)' : 'var(--border-strong)'}
                        strokeWidth={isActive ? '2.5' : '1.5'}
                        className={isActive ? 'animate-energy-dash' : ''}
                      />
                      <circle
                        cx={x}
                        cy="24"
                        r={isActive ? '5' : '3.5'}
                        fill={isActive ? 'var(--accent-primary)' : 'var(--accent-violet)'}
                      />
                    </g>
                  );
                })}
                <circle cx="500" cy="4" r="5" fill="var(--accent-primary)" />
              </svg>
            </div>

            {/* Branch Tabs Strip */}
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:mt-0 lg:grid-cols-6">
              {groups.map((grp) => {
                const Icon = BRANCH_ICONS[grp.category] || Server;
                const isActive = activeBranchId === (grp.id || grp.category);
                return (
                  <button
                    key={grp.category}
                    type="button"
                    onClick={() => {
                      setActiveBranchId(grp.id || grp.category);
                      if (grp.items?.[0]) {
                        setSelectedNode({ ...grp.items[0], category: grp.category });
                      }
                    }}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left font-mono text-[11px] font-semibold transition-all duration-200 ${
                      isActive
                        ? 'border-blue-600 bg-blue-600 text-white shadow-[0_8px_20px_-6px_rgba(37,99,235,0.55)] dark:border-sky-400 dark:bg-sky-500 dark:text-slate-950'
                        : 'hud-inset text-slate-700 hover:border-blue-500/50 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{grp.category}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* 6 Connected RPG Skill Tree Branches */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((group, idx) => {
            const Icon = BRANCH_ICONS[group.category] || Server;
            const isBranchActive = activeBranchId === (group.id || group.category);

            return (
              <Reveal key={group.category} delay={idx * 65}>
                <div
                  onMouseMove={handleSpotlightMove}
                  onMouseLeave={handleSpotlightLeave}
                  className={`hud-panel hud-corners spotlight-card group h-full rounded-2xl p-5 transition-all ${
                    isBranchActive
                      ? 'ring-1 ring-blue-600/50 dark:ring-sky-400/50'
                      : ''
                  }`}
                >
                  <div
                    style={{ borderColor: 'var(--border-subtle)' }}
                    className="mb-4 flex items-center justify-between border-b pb-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-600/30 bg-blue-600/10 text-blue-700 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-300">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-blue-700 dark:text-sky-400">
                          {group.code || `BRANCH-0${idx + 1}`}
                        </div>
                        <h3 className="font-hud text-sm font-bold text-slate-900 dark:text-white">
                          {group.category}
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Branching Tree Node Chain */}
                  <div className="relative pl-4">
                    <span
                      aria-hidden="true"
                      className="absolute bottom-3 left-1.5 top-2 w-[1.5px] bg-gradient-to-b from-blue-600/70 via-sky-500/40 to-indigo-500/20 dark:from-sky-400/70 dark:via-blue-500/40 dark:to-violet-500/20"
                    />
                    <ul className="space-y-2.5">
                      {(group.items || []).map((item) => {
                        const isNodeSelected = selectedNode?.name === item.name;
                        return (
                          <li key={item.name} className="relative">
                            <span
                              aria-hidden="true"
                              className={`absolute -left-[13px] top-4 h-2.5 w-2.5 rounded-full border-2 transition-transform duration-200 ${
                                isNodeSelected
                                  ? 'scale-125 border-blue-600 bg-sky-400 dark:border-sky-300 dark:bg-sky-400'
                                  : 'border-blue-600/60 bg-white dark:border-sky-400/70 dark:bg-slate-950'
                              }`}
                            />
                            <button
                              type="button"
                              onMouseEnter={() => handleSelectNode(group, item)}
                              onClick={() => handleSelectNode(group, item)}
                              className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition-all duration-200 hover:translate-x-1 ${
                                isNodeSelected
                                  ? 'border-blue-600/60 bg-blue-600/10 dark:border-sky-400/60 dark:bg-sky-400/10'
                                  : 'hud-inset hover:border-blue-500/45'
                              }`}
                            >
                              <div className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                                {item.name}
                              </div>
                              <div className="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                                {item.evidence}
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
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
