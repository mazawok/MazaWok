import React, { useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, Mail, MapPin, Phone, Plus } from 'lucide-react';
import { WhatsAppIcon } from '../components/BrandIcons';
import { LocationMap } from '../components/LocationMap';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/assets';
import {
  buildWhatsAppSingleDishUrl,
  buildWhatsAppUrl,
  formatPhoneTel,
  formatPkr,
  formatTime12h,
  getDirectionsUrl,
  getOpenStatus,
} from '../lib/helpers';
import { Link } from '../lib/router';

export const HomePage: React.FC = () => {
  const { t, lang, settings, categories, menuItems, reviews, addToCart } = useApp();
  const [placeUri, setPlaceUri] = useState<string | undefined>(undefined);

  const openStatus = getOpenStatus(settings.openTime, settings.closeTime, settings.closedDay);
  const waQuickUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Assalam-o-Alaikum Maza Wok! I would like to place an order.',
  );
  const directionsUrl = getDirectionsUrl(settings.address, placeUri);

  const categoryNameMap = useMemo(() => {
    const out: Record<string, string> = {};
    for (const c of categories) {
      out[c.id] = lang === 'ur' && c.nameUr ? c.nameUr : c.name;
    }
    return out;
  }, [categories, lang]);

  // Pick 3 photographed signature dishes with unique images so no card repeats a photo.
  const photoSignatures = useMemo(() => {
    const available = menuItems.filter((m) => m.available);
    const chosen: typeof available = [];
    const usedImages = new Set<string>();
    const preferredOrder = [
      'starter-chicken-momos-6',
      'starter-dynamite-prawns',
      'chinese-chicken-manchurian',
    ];

    for (const id of preferredOrder) {
      const found = available.find((m) => m.id === id && m.imageUrl && !usedImages.has(m.imageUrl));
      if (found) {
        chosen.push(found);
        usedImages.add(found.imageUrl!);
      }
    }
    for (const item of available) {
      if (chosen.length >= 3) break;
      if (item.featured && item.imageUrl && !usedImages.has(item.imageUrl) && item.imageUrl !== ASSETS.heroWok) {
        chosen.push(item);
        usedImages.add(item.imageUrl);
      }
    }
    return chosen;
  }, [menuItems]);

  const companionSignatures = useMemo(() => {
    const chosenIds = new Set(photoSignatures.map((p) => p.id));
    const available = menuItems.filter((m) => m.available && !chosenIds.has(m.id));
    const preferred = ['soup-maza-wok-special', 'chowmein-special', 'thai-cashew-chicken'];
    const list = preferred
      .map((id) => available.find((m) => m.id === id))
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
    for (const item of available) {
      if (list.length >= 3) break;
      if (item.featured && !list.some((x) => x.id === item.id)) list.push(item);
    }
    return list;
  }, [menuItems, photoSignatures]);

  const publishedReviews = useMemo(
    () => reviews.filter((r) => r.published).slice(0, 3),
    [reviews],
  );

  const availableCount = useMemo(() => menuItems.filter((m) => m.available).length, [menuItems]);

  const statusText = openStatus.isClosedDay
    ? t.status.closedToday
    : openStatus.isOpen
      ? `${t.status.openNow} · ${t.status.closesAt} ${openStatus.nextLabel}`
      : `${t.status.closedNow} · ${t.status.opensAt} ${openStatus.nextLabel}`;

  return (
    <div>
      {/* Band 1: Full-bleed editorial Hero */}
      <section className="relative bg-[#142A2B] dark:bg-[#09090B] text-[#FAF7F0] overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={ASSETS.heroWok}
            alt="Chef tossing sizzling Chinese chow mein noodles over a flaming wok at Maza Wok"
            loading="eager"
            className="w-full h-full object-cover object-center md:object-[70%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0E2021]/95 via-[#142C2D]/88 to-[#142C2D]/58 md:via-[#142C2D]/82 md:to-[#142C2D]/35 dark:from-[#09090B]/95 dark:via-[#09090B]/88 dark:to-[#09090B]/60 md:dark:via-[#09090B]/84 md:dark:to-[#09090B]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E2021]/85 md:from-[#102425]/70 dark:from-[#09090B]/88 md:dark:from-[#09090B]/80 via-transparent to-[#0E2021]/30 md:to-transparent" />
          {/* Subtle compositor-only rising steam haze */}
          <div
            aria-hidden="true"
            className="animate-steam pointer-events-none absolute right-[24%] top-[18%] w-56 h-56 rounded-full bg-white/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="animate-steam-delayed pointer-events-none absolute right-[16%] top-[32%] w-44 h-44 rounded-full bg-[#E6CF92]/10 blur-3xl"
          />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 md:px-6 py-9 md:py-24 lg:py-28">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
              <img
                src={ASSETS.logo}
                alt="Maza Wok – Chinese & Thai Café"
                className="w-13 h-13 md:w-20 md:h-20 rounded-full shrink-0 shadow-md"
              />
              <div className="text-xs md:text-sm text-[#F2E2B6] leading-snug min-w-0">
                <p className="font-medium truncate">{t.home.kicker}</p>
                <p className="text-[#D7E2E0] mt-0.5 text-xs md:text-sm">{statusText}</p>
              </div>
            </div>

            <h1 className="font-display font-semibold text-balance text-[#FAF7F0] text-[clamp(1.85rem,7vw,3.75rem)] md:text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.12] tracking-tight">
              {t.home.headline}
            </h1>

            <p className="mt-3 md:mt-5 text-[15px] md:text-lg text-[#E2ECEA] leading-relaxed max-w-xl">
              {t.home.subcopy}
            </p>

            {/* Primary CTA + paired secondary actions */}
            <div className="mt-6 md:mt-8 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-4">
              <a
                href={waQuickUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="col-span-2 sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-xl sm:rounded-lg bg-flame text-white text-sm md:text-base font-semibold hover:bg-flame-hover active:scale-[0.99] transition-all min-h-[48px] sm:min-h-[46px] whitespace-nowrap"
              >
                <WhatsAppIcon className="w-5 h-5 shrink-0" />
                <span>{t.home.orderWhatsapp}</span>
              </a>
              <Link
                to="/menu"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-lg border border-[#FAF7F0]/45 bg-white/5 sm:bg-transparent text-[#FAF7F0] text-xs sm:text-sm md:text-base font-medium hover:bg-white/10 active:scale-[0.99] transition-all min-h-[44px] sm:min-h-[46px] whitespace-nowrap"
              >
                <span>{t.home.viewMenu}</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 rtl:rotate-180 shrink-0" />
              </Link>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-2 py-2.5 sm:py-2 rounded-xl sm:rounded-none border border-[#F2E2B6]/40 sm:border-0 text-xs sm:text-sm font-medium text-[#F2E2B6] hover:text-white hover:bg-white/10 sm:hover:bg-transparent sm:underline underline-offset-4 min-h-[44px] sm:min-h-0 whitespace-nowrap transition-colors"
              >
                <span>{t.home.getDirections}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>

            {/* Quiet utility metadata + mobile install prompt */}
            <div className="mt-6 md:mt-10 pt-4 md:pt-5 border-t border-white/15 flex flex-wrap items-center gap-x-4 md:gap-x-5 gap-y-2 text-xs md:text-sm text-[#D7E2E0]">
              <span className="font-latin tabular-nums">
                {formatTime12h(settings.openTime)} – {formatTime12h(settings.closeTime)} (PKT)
              </span>
              <span aria-hidden="true">·</span>
              <a
                href={formatPhoneTel(settings.phonePrimary)}
                className="font-latin tabular-nums hover:text-white"
              >
                {settings.phonePrimary}
              </a>
              <div className="md:hidden ms-auto">
                <PWAInstallButton variant="utility" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Signature Dishes (Warm cream canvas) */}
      <section className="bg-canvas py-10 md:py-24">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 md:gap-4 mb-6 md:mb-10">
            <div>
              <h2 className="font-display text-2xl md:text-4xl font-semibold text-ink-strong tracking-tight">
                {t.home.signaturesHeading}
              </h2>
              <p className="mt-1.5 md:mt-2 text-sm md:text-base text-ink-muted max-w-xl">
                {t.home.signaturesSub}
              </p>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 text-sm font-semibold text-wine-ink hover:text-ink-strong transition-colors whitespace-nowrap shrink-0"
            >
              <span>
                {t.home.exploreFullMenu} ({availableCount})
              </span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>

          {/* 3-column uniform photo grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-7">
            {photoSignatures.map((dish) => {
              const title = lang === 'ur' && dish.nameUr ? dish.nameUr : dish.name;
              const desc = lang === 'ur' && dish.descriptionUr ? dish.descriptionUr : dish.description;
              return (
                <article
                  key={dish.id}
                  className="bg-surface border border-line rounded-2xl md:rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="aspect-[16/10] md:aspect-[4/3] w-full overflow-hidden bg-band-muted">
                    <SafeImage
                      src={dish.imageUrl || ''}
                      alt={dish.name}
                      fallbackLabel={dish.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 md:p-6 flex flex-col flex-1">
                    <p className="text-xs text-wine-ink font-medium">
                      {categoryNameMap[dish.categoryId] || dish.categoryId}
                      {dish.badge ? ` · ${dish.badge}` : ''}
                    </p>
                    <h3 className="font-display text-xl font-semibold text-ink-strong mt-1.5 leading-snug">
                      {title}
                    </h3>
                    {desc && (
                      <p className="text-sm text-ink-muted mt-2 leading-relaxed line-clamp-2">
                        {desc}
                      </p>
                    )}

                    <div className="mt-auto pt-4 md:pt-5 border-t border-line-soft flex items-center justify-between gap-3">
                      <div className="font-latin tabular-nums">
                        <p className="text-base font-semibold text-ink-strong">
                          {formatPkr(dish.singlePrice)}
                        </p>
                        {dish.familyPrice !== null && (
                          <p className="text-xs text-ink-muted">
                            {t.menu.family}: {formatPkr(dish.familyPrice)}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={buildWhatsAppSingleDishUrl(settings, dish, 'Single')}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${t.menu.whatsappItem}: ${dish.name}`}
                          className="w-10 h-10 md:w-9 md:h-9 inline-flex items-center justify-center rounded-xl md:rounded-lg border border-line text-brand-ink hover:bg-surface-tint transition-colors"
                        >
                          <WhatsAppIcon className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => addToCart(dish, 'Single')}
                          className="inline-flex items-center gap-1 px-4 md:px-3.5 py-2 rounded-xl md:rounded-lg bg-brand-btn text-white text-sm font-semibold hover:bg-brand-hover active:scale-[0.98] transition-all cursor-pointer min-h-[40px] md:min-h-[36px]"
                        >
                          <Plus className="w-4 h-4" />
                          <span>{t.menu.add}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Typographic companion row for 3 more evening favourites */}
          {companionSignatures.length > 0 && (
            <div className="mt-9 md:mt-12 pt-6 md:pt-8 border-t border-line">
              <p className="text-sm font-semibold text-wine-ink mb-4 md:mb-5">{t.home.alsoPopular}</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-4 md:gap-y-6">
                {companionSignatures.map((dish) => {
                  const title = lang === 'ur' && dish.nameUr ? dish.nameUr : dish.name;
                  return (
                    <div
                      key={dish.id}
                      className="flex items-start justify-between gap-4 pb-5 border-b border-line"
                    >
                      <div className="min-w-0">
                        <p className="text-xs text-ink-muted">
                          {categoryNameMap[dish.categoryId]}
                          {dish.badge ? ` · ${dish.badge}` : ''}
                        </p>
                        <h3 className="font-semibold text-base text-ink-strong mt-0.5 leading-snug">
                          {title}
                        </h3>
                        <p className="text-sm text-ink-muted mt-1 font-latin tabular-nums">
                          {formatPkr(dish.singlePrice)}
                          {dish.familyPrice !== null
                            ? ` / ${formatPkr(dish.familyPrice)} ${t.menu.family}`
                            : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(dish, 'Single')}
                        aria-label={`${t.menu.add} ${dish.name}`}
                        className="mt-0.5 px-3.5 py-2 md:px-3 md:py-1.5 rounded-xl md:rounded-lg border border-brand-line/35 text-ink-strong text-xs font-semibold hover:bg-brand-btn hover:text-white active:scale-[0.98] transition-all cursor-pointer shrink-0 whitespace-nowrap min-h-[36px] md:min-h-0"
                      >
                        + {t.menu.add}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Band 3: The Café & Atmosphere (Deep teal brand band) */}
      <section className="bg-band-brand text-[#FAF7F0] border-y border-transparent dark:border-line py-10 md:py-24">
        <div className="max-w-6xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 overflow-hidden rounded-2xl md:rounded-xl bg-band-muted">
            <SafeImage
              src={ASSETS.interior}
              alt="Maza Wok dining room interior with deep teal walls, marble tables, maroon velvet chairs, and warm brass pendant lights"
              className="w-full h-full aspect-[16/10] lg:aspect-auto object-cover"
            />
          </div>
          <div className="lg:col-span-5 flex flex-col justify-center">
            <h2 className="font-display text-2xl md:text-4xl font-semibold text-balance leading-tight">
              {t.home.cafeHeading}
            </h2>
            <p className="mt-3 md:mt-4 text-sm md:text-base text-[#E3ECEA] leading-relaxed">
              {t.home.cafeBody}
            </p>

            <dl className="mt-7 divide-y divide-white/15 border-y border-white/15 text-sm">
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="text-[#F2E2B6] font-medium">{t.home.cafeHoursLabel}</dt>
                <dd className="text-[#FAF7F0] font-latin tabular-nums text-end">
                  {formatTime12h(settings.openTime)} – {formatTime12h(settings.closeTime)}
                </dd>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <dt className="text-[#F2E2B6] font-medium">{t.home.cafeServiceLabel}</dt>
                <dd className="text-[#FAF7F0] text-end">{t.home.cafeServiceValue}</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/reservations"
                className="px-5 py-2.5 rounded-lg bg-[#FCFBF8] text-[#1B3738] dark:bg-[#F5F2EB] dark:text-[#09090B] text-sm font-semibold hover:bg-[#F2E2B6] transition-colors whitespace-nowrap"
              >
                {t.home.bookTable}
              </Link>
              <Link
                to="/about"
                className="text-sm font-medium text-[#F2E2B6] hover:text-white underline underline-offset-4 whitespace-nowrap"
              >
                {t.home.readStory}
              </Link>
              <Link
                to="/gallery"
                className="text-sm font-medium text-[#F2E2B6] hover:text-white underline underline-offset-4 whitespace-nowrap"
              >
                {t.home.viewGallery}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: Visit Us (Map) & Guest Impressions */}
      <section className="bg-canvas py-10 md:py-24">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center">
              <h2 className="font-display text-2xl md:text-4xl font-semibold text-ink-strong">
                {t.home.findUsHeading}
              </h2>
              <p className="mt-2 md:mt-2.5 text-sm md:text-base text-ink-muted">
                {t.home.findUsSub}
              </p>

              <ul className="mt-6 space-y-4 text-sm md:text-base text-ink">
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-wine-ink shrink-0 mt-0.5" />
                  <span>
                    {lang === 'ur' ? settings.addressUr || settings.address : settings.address}
                  </span>
                </li>
                <li className="flex items-start gap-3 font-latin tabular-nums">
                  <Phone className="w-5 h-5 text-wine-ink shrink-0 mt-0.5" />
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    <a
                      href={formatPhoneTel(settings.phonePrimary)}
                      className="font-medium hover:text-brand-ink underline underline-offset-2"
                    >
                      {settings.phonePrimary}
                    </a>
                    {settings.phoneSecondary && (
                      <a
                        href={formatPhoneTel(settings.phoneSecondary)}
                        className="font-medium hover:text-brand-ink underline underline-offset-2"
                      >
                        {settings.phoneSecondary}
                      </a>
                    )}
                  </div>
                </li>
                <li className="flex items-start gap-3 font-latin">
                  <Mail className="w-5 h-5 text-wine-ink shrink-0 mt-0.5" />
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <a href={`mailto:${settings.emailPrimary}`} className="hover:text-brand-ink">
                      {settings.emailPrimary}
                    </a>
                    {settings.emailSecondary && (
                      <a href={`mailto:${settings.emailSecondary}`} className="hover:text-brand-ink">
                        {settings.emailSecondary}
                      </a>
                    )}
                  </div>
                </li>
              </ul>

              <p className="mt-5 text-sm font-medium text-brand-ink">{statusText}</p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-btn text-white text-sm font-semibold hover:bg-brand-hover transition-colors"
                >
                  <span>{t.home.getDirections}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-brand-line/35 text-ink-strong text-sm font-semibold hover:bg-surface-tint transition-colors"
                >
                  {t.nav.contact}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <LocationMap
                className="h-[240px] sm:h-[320px] md:h-[400px] lg:h-full lg:min-h-[380px]"
                onPlaceUri={setPlaceUri}
              />
            </div>
          </div>

          {/* Guest reviews (owner-curated only) or concrete dining promises */}
          <div className="mt-10 md:mt-16 pt-8 md:pt-12 border-t border-line">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 md:gap-4 mb-6 md:mb-8">
              <h3 className="font-display text-2xl md:text-3xl font-semibold text-ink-strong">
                {t.home.reviewsHeading}
              </h3>
              {settings.googleReviewUrl && (
                <a
                  href={settings.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-wine-ink hover:underline whitespace-nowrap"
                >
                  <span>{t.home.leaveReview}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            {publishedReviews.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {publishedReviews.map((rev) => (
                  <figure
                    key={rev.id}
                    className="bg-surface border border-line rounded-xl p-6 flex flex-col justify-between"
                  >
                    <blockquote className="text-sm md:text-base text-ink leading-relaxed">
                      “{rev.quote}”
                    </blockquote>
                    <figcaption className="mt-5 pt-4 border-t border-line-soft text-xs text-ink-muted flex items-center justify-between">
                      <span className="font-semibold text-ink-strong">{rev.author}</span>
                      <span className="font-latin tabular-nums">
                        {rev.rating}/5 · {rev.source}
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <div>
                <p className="text-base text-ink-muted max-w-2xl mb-8">{t.home.reviewsEmpty}</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {t.home.promises.map((p, idx) => (
                    <div key={p.title} className="pt-4 border-t border-line">
                      <p className="font-display text-lg font-semibold text-ink-strong">
                        0{idx + 1}. {p.title}
                      </p>
                      <p className="mt-2 text-sm text-ink-muted leading-relaxed">{p.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
