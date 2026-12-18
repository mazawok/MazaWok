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
    <div className="bg-[#F6F3EC] min-h-screen">
      <section className="bg-[#1B3738] text-[#FAF7F0] py-12 md:py-16">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <h1 className="font-display text-3xl md:text-5xl font-semibold tracking-tight">
            {t.gallery.heading}
          </h1>
          <p className="mt-2.5 text-base text-[#D7E2E0] max-w-xl">{t.gallery.subcopy}</p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 md:py-14">
        <div className="inline-flex items-center p-1 rounded-lg bg-[#ECE7DC] border border-[#DED8CA] mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setFilter(tab.value);
                setLightboxIdx(null);
              }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                filter === tab.value
                  ? 'bg-[#1B3738] text-[#FAF7F0]'
                  : 'text-[#4A5656] hover:text-[#1B3738]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group text-start bg-[#FCFBF8] border border-[#DED8CA] rounded-xl overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315D5E]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#234546]">
                <SafeImage
                  src={photo.imageUrl}
                  alt={photo.alt}
                  fallbackLabel={photo.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="px-4 py-3 flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold text-[#1B3738] truncate">
                  {lang === 'ur' && photo.titleUr ? photo.titleUr : photo.title}
                </p>
                <span className="text-xs text-[#6E1F2A] shrink-0">{photo.category}</span>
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
          className="fixed inset-0 z-50 bg-[#0D1C1D]/92 flex items-center justify-center p-4"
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
                className="absolute start-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % visible.length)}
                aria-label={t.gallery.next}
                className="absolute end-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 text-white hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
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
