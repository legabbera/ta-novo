'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Alternar tema"
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-surface text-text-muted"
      >
        <Sun className="h-4 w-4" />
      </button>
    );
  }

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label="Alternar modo claro e escuro"
      title={isDark ? 'Mudar para Modo Claro' : 'Mudar para Estúdio Noturno (Dark Mode)'}
      className="flex h-9 w-9 items-center justify-center rounded-xl border border-subtle bg-surface text-text-primary transition hover:border-accent-primary hover:text-accent-primary"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
