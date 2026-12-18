import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { GalleryCategory } from '../types';

export const GalleryPage: React.FC = () => {
  const { t, lang, gallery } = useApp();
  const [filter, setFilter] = useState<'All' | GalleryCategory>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const visible = useMemo(() => {
    const sorted = [...gallery].sort((a, b) => a.sortOrder - b.sortOrder);
    return filter === 'All' ? sorted : sorted.filter((g) => g.category === filter);
  }, [gallery, filter]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? null : (i + 1) % visible.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) => (i === null ? null : (i - 1 + visible.length) % visible.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, visible.length]);

  const tabs: { value: 'All' | GalleryCategory; label: string }[] = [
    { value: 'All', label: t.gallery.all },
    { value: 'Food', label: t.gallery.food },
    { value: 'Café', label: t.gallery.cafe },
    { value: 'Events', label: t.gallery.events },
  ];

  const activePhoto = lightboxIdx !== null ? visible[lightboxIdx] : null;

  return (
    <div className="bg-canvas min-h-screen">
      <section className="bg-band-deep text-[#FAF7F0] border-b border-transparent dark:border-line py-7 md:py-16">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <h1 className="font-display text-2xl md:text-5xl font-semibold tracking-tight">
            {t.gallery.heading}
          </h1>
          <p className="mt-1.5 md:mt-2.5 text-sm md:text-base text-[#D7E2E0] max-w-xl">
            {t.gallery.subcopy}
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-14">
        <div className="grid grid-cols-4 sm:inline-flex items-center p-1 rounded-xl sm:rounded-lg bg-surface-track border border-line w-full sm:w-auto mb-5 md:mb-8 gap-0.5 sm:gap-0">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setFilter(tab.value);
                setLightboxIdx(null);
              }}
              className={`px-2 sm:px-4 py-2 rounded-lg sm:rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer truncate ${
                filter === tab.value
                  ? 'bg-chip-active text-[#FAF7F0] dark:ring-1 dark:ring-white/15'
                  : 'text-ink-muted hover:text-ink-strong'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 md:gap-6">
          {visible.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group text-start bg-surface border border-line rounded-xl overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-line"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-band-muted">
                <SafeImage
                  src={photo.imageUrl}
                  alt={photo.alt}
                  fallbackLabel={photo.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="px-2.5 py-2 md:px-4 md:py-3 flex items-baseline justify-between gap-2">
                <p className="text-xs md:text-sm font-semibold text-ink-strong truncate">
                  {lang === 'ur' && photo.titleUr ? photo.titleUr : photo.title}
                </p>
                <span className="hidden sm:inline text-xs text-wine-ink shrink-0">
                  {photo.category}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Accessible Lightbox */}
      {activePhoto && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 bg-[#0D1C1D]/92 dark:bg-black/95 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label={t.gallery.close}
            className="absolute top-4 end-4 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {visible.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx - 1 + visible.length) % visible.length)}
                aria-label={t.gallery.previous}
                className="absolute start-2.5 md:start-4 top-1/2 -translate-y-1/2 w-9 h-9 md:w-11 md:h-11 rounded-full bg-white/15 text-white hover:bg-white/25 inline-flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % visible.length)}
                aria-label={t.gallery.next}
                className="absolute end-2.5 md:end-4 top-1/2 -translate-y-1/2 w-9 h-9 md:w-11 md:h-11 rounded-full bg-white/15 text-white hover:bg-white/25 inline-flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
              </button>
            </>
          )}

          <figure className="max-w-4xl w-full text-center">
            <img
              src={activePhoto.imageUrl}
              alt={activePhoto.alt}
              referrerPolicy="no-referrer"
              className="max-h-[78vh] w-auto mx-auto rounded-lg object-contain"
            />
            <figcaption className="mt-4 text-sm text-[#F6F3EC]">
              {lang === 'ur' && activePhoto.titleUr ? activePhoto.titleUr : activePhoto.title}{' '}
              <span className="text-[#E6CF92]">· {activePhoto.category}</span>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
};
