import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ThemeToggleProps {
  /**
   * 'utility' — tiny single-line toggle for the dark desktop utility strip & footer
   * 'icon'    — compact square icon button for the mobile top header
   * 'labeled' — compact 2-choice Classic / Black switcher for the mobile drawer
   */
  variant?: 'utility' | 'icon' | 'labeled';
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ variant = 'utility' }) => {
  const { theme, setTheme, toggleTheme, lang } = useApp();
  const isDark = theme === 'dark';

  const classicLabel = lang === 'ur' ? 'کلاسک' : 'Classic';
  const darkLabel = lang === 'ur' ? 'بلیک' : 'Black';
  const nextLabel = isDark ? classicLabel : darkLabel;
  const ariaLabel =
    lang === 'ur'
      ? isDark
        ? 'کلاسک تھیم لگائیں'
        : 'بلیک تھیم لگائیں'
      : isDark
        ? 'Switch to Classic theme'
        : 'Switch to Black theme';

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={ariaLabel}
        aria-pressed={isDark}
        title={ariaLabel}
        className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-line bg-canvas text-ink-strong hover:bg-surface-tint transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-line"
      >
        {isDark ? <Sun className="w-3.5 h-3.5 text-[#E6CF92]" /> : <Moon className="w-3.5 h-3.5" />}
      </button>
    );
  }

  if (variant === 'labeled') {
    return (
      <div
        role="group"
        aria-label={lang === 'ur' ? 'تھیم منتخب کریں' : 'Theme selection'}
        className="inline-flex items-center p-0.5 rounded-md bg-surface-track border border-line text-xs shrink-0"
      >
        <button
          type="button"
          onClick={() => setTheme('classic')}
          aria-pressed={!isDark}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
            !isDark
              ? 'bg-surface text-ink-strong shadow-xs'
              : 'text-ink-muted hover:text-ink-strong'
          }`}
        >
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-[#315D5E] border border-[#E6CF92]"
          />
          <span>{classicLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => setTheme('dark')}
          aria-pressed={isDark}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
            isDark
              ? 'bg-chip-active text-[#F5F2EB] ring-1 ring-white/15'
              : 'text-ink-muted hover:text-ink-strong'
          }`}
        >
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-[#09090B] border border-white/60"
          />
          <span>{darkLabel}</span>
        </button>
      </div>
    );
  }

  // 'utility': ultra-compact toggle sitting quietly in dark strip/footer
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={ariaLabel}
      aria-pressed={isDark}
      title={ariaLabel}
      className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#E6ECEB] hover:text-[#E6CF92] transition-colors cursor-pointer whitespace-nowrap shrink-0"
    >
      {isDark ? <Sun className="w-3 h-3 text-[#E6CF92]" /> : <Moon className="w-3 h-3" />}
      <span>{nextLabel}</span>
    </button>
  );
};
