import React, { useEffect, useState } from 'react';
import { Download, PlusSquare, Share, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  /** 'utility' fits inside the dark desktop top strip / footer; 'drawer' fits inside the mobile drawer */
  variant?: 'utility' | 'drawer';
  onAfterClick?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'utility',
  onAfterClick,
}) => {
  const { lang } = useApp();
  const { isInstalled, canInstallNative, canShowIOSGuide, installing, install } = usePWAInstall();
  const [iosGuideOpen, setIosGuideOpen] = useState(false);

  useEffect(() => {
    if (!iosGuideOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIosGuideOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [iosGuideOpen]);

  if (isInstalled || (!canInstallNative && !canShowIOSGuide)) {
    return null;
  }

  const label = lang === 'ur' ? 'ایپ انسٹال کریں' : 'Install App';

  const handleClick = async () => {
    if (canInstallNative) {
      await install();
      onAfterClick?.();
    } else if (canShowIOSGuide) {
      setIosGuideOpen(true);
    }
  };

  return (
    <>
      {variant === 'drawer' ? (
        <button
          type="button"
          onClick={() => void handleClick()}
          disabled={installing}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-btn text-white text-xs font-semibold hover:bg-brand-hover disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>{label}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void handleClick()}
          disabled={installing}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#F2E2B6] hover:text-white disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3 h-3 shrink-0" />
          <span>{label}</span>
        </button>
      )}

      {iosGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'ur' ? 'ایپ ہوم اسکرین پر شامل کریں' : 'Add Maza Wok to Home Screen'}
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-4 bg-[#102223]/60 dark:bg-black/75"
        >
          <div className="w-full max-w-sm bg-surface text-ink border border-line rounded-xl p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-ink-strong">
                {lang === 'ur' ? 'مزہ ووک ایپ انسٹال کریں' : 'Install Maza Wok'}
              </h2>
              <button
                type="button"
                onClick={() => setIosGuideOpen(false)}
                aria-label={lang === 'ur' ? 'بند کریں' : 'Close'}
                className="w-8 h-8 inline-flex items-center justify-center rounded-md text-ink-muted hover:bg-surface-tint cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-2 text-xs text-ink-muted leading-relaxed">
              {lang === 'ur'
                ? 'سفاری میں ایپ کی طرح استعمال کرنے کے لیے:'
                : 'To install this app on your iPhone or iPad in Safari:'}
            </p>
            <ol className="mt-3 space-y-2.5 text-sm text-ink">
              <li className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-md bg-surface-tint text-brand-ink inline-flex items-center justify-center shrink-0">
                  <Share className="w-3.5 h-3.5" />
                </span>
                <span>
                  {lang === 'ur' ? 'نیچے Share آئیکن پر ٹیپ کریں' : 'Tap the Share button in Safari'}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-md bg-surface-tint text-brand-ink inline-flex items-center justify-center shrink-0">
                  <PlusSquare className="w-3.5 h-3.5" />
                </span>
                <span>
                  {lang === 'ur' ? '"Add to Home Screen" منتخب کریں' : 'Choose "Add to Home Screen"'}
                </span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setIosGuideOpen(false)}
              className="mt-4 w-full py-2 rounded-lg bg-brand-btn text-white text-sm font-semibold hover:bg-brand-hover cursor-pointer"
            >
              {lang === 'ur' ? 'ٹھیک ہے' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
