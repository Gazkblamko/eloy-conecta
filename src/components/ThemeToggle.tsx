import React from 'react';
import {Moon, Sun} from 'lucide-react';
import type {ThemeMode} from '../services/themeService';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
  compact?: boolean;
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  theme,
  onToggle,
  compact = false,
  className = '',
}) => {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'}
      title={isDark ? 'Modo claro' : 'Modo escuro'}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#DCE4EE] bg-white px-3 py-2 text-xs font-semibold text-[#0F294A] transition-colors hover:bg-[#EAF3FC] dark:border-[#243652] dark:bg-[#121E31] dark:text-[#F1F5F9] dark:hover:bg-[#19273E] whitespace-nowrap shrink-0 ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-amber-400 shrink-0" />
      ) : (
        <Moon className="h-4 w-4 text-[#1769AA] shrink-0" />
      )}
      {!compact && <span>{isDark ? 'Modo claro' : 'Modo escuro'}</span>}
    </button>
  );
};
