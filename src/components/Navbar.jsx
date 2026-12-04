import { useEffect, useRef, useState } from 'react';
import { Download, Menu, Moon, Sun, Terminal, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const NAV_LINKS = [
  { href: '#about', id: 'about', label: 'Profile' },
  { href: '#projects', id: 'projects', label: 'Missions' },
  { href: '#skills', id: 'skills', label: 'Skill Tree' },
  { href: '#achievements', id: 'achievements', label: 'Trophies' },
  { href: '#contact', id: 'contact', label: 'Comms' },
];

export default function Navbar({ resumeUrl }) {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeId, setActiveId] = useState('');
  const navRef = useRef(null);

  const isDark = theme === 'dark';

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min((window.scrollY / docHeight) * 100, 100) : 0;
      setScrollProgress(pct);

      const marker = window.scrollY + window.innerHeight * 0.35;
      let current = '';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el && el.offsetTop <= marker) {
          current = link.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header
      ref={navRef}
      style={{ backgroundColor: 'var(--bg-nav)', borderColor: 'var(--border-subtle)' }}
      className="sticky top-0 z-50 border-b backdrop-blur-xl transition-colors duration-300"
    >
      {/* Top Scroll Progress Bar */}
      <div
        aria-hidden="true"
        style={{ width: `${scrollProgress}%` }}
        className="h-[2.5px] bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-500 transition-[width] duration-75"
      />

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Identifier */}
        <div className="flex items-center gap-2.5">
          <a
            href="#top"
            className="group inline-flex items-center gap-2 font-hud text-sm font-bold tracking-wider text-slate-900 transition-colors hover:text-blue-600 dark:text-slate-100 dark:hover:text-sky-400 sm:text-base"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-blue-600/30 bg-blue-600/10 text-blue-600 transition-transform duration-300 group-hover:rotate-6 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-400">
              <Terminal className="h-3.5 w-3.5" />
            </span>
            <span>JITENDRA.exe</span>
          </a>

          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300 lg:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500 dark:bg-emerald-400" />
            <span>{isDark ? 'Deep Space' : 'Cmd Center'}</span>
          </span>
        </div>

        {/* Single Consolidated Desktop Navigation */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`relative py-1 font-mono text-xs font-semibold uppercase tracking-wider transition-colors ${
                  isActive
                    ? 'text-blue-700 dark:text-sky-400'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                <span
                  className={`absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-blue-600 transition-transform duration-200 dark:bg-sky-400 ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Actions: Animated Dual-Theme Switcher + Resume + Mobile Drawer */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to Light Mode (Future Command Center)' : 'Switch to Dark Mode (Deep Space)'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="group relative inline-flex h-9 items-center gap-2 rounded-xl border border-blue-600/25 bg-white/80 px-2.5 font-mono text-xs font-semibold text-slate-800 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-600/60 hover:shadow-[0_6px_20px_-6px_rgba(37,99,235,0.4)] dark:border-sky-400/30 dark:bg-slate-900/90 dark:text-slate-100 dark:hover:border-sky-400/70 sm:px-3"
          >
            <span className="relative flex h-5 w-5 items-center justify-center overflow-hidden rounded-full bg-blue-600/10 text-blue-700 dark:bg-sky-400/15 dark:text-sky-300">
              <Sun
                className={`absolute h-3.5 w-3.5 transition-all duration-300 ${
                  isDark ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'
                }`}
              />
              <Moon
                className={`absolute h-3.5 w-3.5 transition-all duration-300 ${
                  isDark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'
                }`}
              />
            </span>
            <span className="hidden sm:inline">{isDark ? 'Deep Space' : 'Light HUD'}</span>
          </button>

          <a
            href={encodeURI(resumeUrl || '/images/Jitendra Choudhary - Resume.pdf')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-300 bg-white/90 px-3 font-mono text-xs font-semibold text-slate-800 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-600/60 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-sky-400/60 dark:hover:text-sky-300"
          >
            <span className="hidden xs:inline sm:inline">Resume</span>
            <Download className="h-3.5 w-3.5" />
          </a>

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300 bg-white/90 text-slate-700 transition-colors hover:border-blue-500 hover:text-slate-950 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile Navigation"
          style={{ backgroundColor: 'var(--bg-nav)', borderColor: 'var(--border-subtle)' }}
          className="border-t px-4 py-4 backdrop-blur-xl md:hidden"
        >
          <div className="mb-3 flex items-center justify-between rounded-xl border border-blue-600/20 bg-blue-500/5 px-3 py-2 font-mono text-xs text-slate-700 dark:border-sky-400/20 dark:text-slate-300">
            <span>Interface Theme</span>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-2.5 py-1 font-semibold text-white dark:bg-sky-500 dark:text-slate-950"
            >
              {isDark ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
              <span>{isDark ? 'Deep Space' : 'Cmd Center'}</span>
            </button>
          </div>
          <div className="flex flex-col space-y-1.5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`rounded-xl px-3 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider transition-colors ${
                  activeId === item.id
                    ? 'bg-blue-600/12 text-blue-700 dark:bg-sky-500/15 dark:text-sky-300'
                    : 'text-slate-700 hover:bg-slate-200/70 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
