import React, { useCallback, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

// Dark mode: user toggle wins, otherwise the system preference. The initial
// class is set pre-paint by public/theme-init.js; this component only flips
// it and persists the choice. Keep the key in sync with theme-init.js.
export const THEME_STORAGE_KEY = 'relife_theme';

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
}

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [dark, setDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark'),
  );

  // Follow system changes only while the user has not made an explicit choice.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(THEME_STORAGE_KEY);
      } catch {
        /* ignore */
      }
      if (saved !== 'dark' && saved !== 'light') {
        setDark(e.matches);
        applyTheme(e.matches);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const toggle = useCallback(() => {
    setDark((prev) => {
      const next = !prev;
      applyTheme(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
      } catch {
        /* persistence is best-effort */
      }
      return next;
    });
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? 'تغییر به حالت روشن' : 'تغییر به حالت تیره'}
      title={dark ? 'حالت روشن' : 'حالت تیره'}
      className={`p-2.5 rounded-full text-slate-600 hover:text-[var(--color-primary,#2f6f8f)] hover:bg-slate-100 transition-colors cursor-pointer ${className}`}
    >
      {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
};
