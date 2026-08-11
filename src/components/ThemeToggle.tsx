import React from 'react';
import { Sun, Moon, Laptop } from 'lucide-react';
import { ThemeMode } from '../types/family';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  compact?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, onToggleTheme, compact }) => {
  const getThemeIcon = () => {
    if (theme === 'dark') return <Moon size={12} className="text-purple-300" />;
    if (theme === 'light') return <Sun size={12} className="text-amber-500" />;
    return <Laptop size={12} className="text-blue-400" />;
  };

  const getThemeLabel = () => {
    if (theme === 'dark') return 'Dark';
    if (theme === 'light') return 'Light';
    return 'Auto';
  };

  return (
    <button
      onClick={onToggleTheme}
      title={`Theme: ${theme.toUpperCase()} (Click to cycle Light / Dark / Auto System)`}
      className={`relative inline-flex items-center justify-between rounded-full p-1 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-brand-purple ${
        theme === 'dark'
          ? 'bg-slate-800 text-amber-300 border border-slate-700'
          : theme === 'light'
          ? 'bg-amber-100 text-amber-700 border border-amber-300'
          : 'bg-blue-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-700'
      } ${compact ? 'px-2.5 py-1' : 'px-3 py-1.5'}`}
    >
      <span className="sr-only">Toggle theme</span>

      <div className="flex items-center gap-1.5 font-black text-[11px]">
        {getThemeIcon()}
        <span>{getThemeLabel()}</span>
      </div>
    </button>
  );
};
