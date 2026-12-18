import React, { useState } from 'react';
import { ChevronLeft, Globe, ShoppingBag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/assets';
import { Link, useRouter } from '../lib/router';
import { PWAInstallButton } from './PWAInstallButton';
import { ThemeToggle } from './ThemeToggle';

export const Header: React.FC = () => {
  const { t, lang, toggleLang, settings, cartCount, setCartDrawerOpen } = useApp();
  const { path, hash } = useRouter();
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const bannerMessage =
    lang === 'ur' ? settings.bannerTextUr || settings.bannerText : settings.bannerText;
  const showBanner = settings.bannerEnabled && Boolean(bannerMessage?.trim()) && !bannerDismissed;

  const navItems = [
    { to: '/', label: t.nav.home },
    { to: '/menu', label: t.nav.menu },
    { to: '/about', label: t.nav.about },
    { to: '/gallery', label: t.nav.gallery },
    { to: '/contact', label: t.nav.contact },
  ];

  const isActive = (to: string) => (to === '/' ? path === '/' : path.startsWith(to));
  const isHome = path === '/';

  const mobilePageTitle = (() => {
    switch (path) {
      case '/menu':
        return lang === 'ur' ? 'مینو' : t.nav.menu;
      case '/order':
        return lang === 'ur' ? 'آرڈر' : t.nav.order;
      case '/gallery':
        return lang === 'ur' ? 'گیلری' : t.nav.gallery;
      case '/contact':
        if (hash === 'location') return lang === 'ur' ? 'لوکیشن' : 'Location';
        return lang === 'ur' ? 'رابطہ' : t.nav.contact;
      case '/about':
        return lang === 'ur' ? 'ہمارے بارے میں' : t.nav.about;
      case '/reservations':
        return lang === 'ur' ? 'ٹیبل بکنگ' : t.nav.reservations;
      case '/privacy':
        return lang === 'ur' ? 'پرائیویسی' : t.nav.privacy;
      case '/admin':
        return lang === 'ur' ? 'ایڈمن پینل' : 'Admin';
      default:
        return 'Maza Wok';
    }
  })();

  return (
    <>
      {/* Static (non-sticky) desktop announcement, install, theme & language utility strip */}
      <div className="hidden md:block bg-band-deep text-[#F2E2B6] border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 h-9 flex items-center justify-between gap-4 text-xs">
          <div className="min-w-0 truncate">
            {showBanner ? (
              <span>{bannerMessage}</span>
            ) : (
              <span className="text-[#D7E2E0]">
                {lang === 'ur' ? settings.addressUr || settings.address : settings.address}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3.5 shrink-0">
            {showBanner && (
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="Dismiss announcement"
                className="text-[#D7E2E0]/80 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <PWAInstallButton variant="utility" />
            <ThemeToggle variant="utility" />
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 text-[11px] text-[#F6F3EC] hover:text-[#E6CF92] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="w-3 h-3" />
              <span>{lang === 'en' ? 'اردو' : 'English'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sticky top app bar — clean native mobile bar (no hamburger/drawer) + desktop 3-zone header */}
      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-xl border-b border-line pt-safe">
        <div className="max-w-6xl mx-auto px-3.5 md:px-6 h-[52px] md:h-16 flex items-center justify-between gap-3 md:gap-8">
          {/* Mobile left slot: Home brand mark OR compact back-to-home + current screen title */}
          <div className="flex md:hidden items-center gap-2 min-w-0">
            {!isHome && (
              <Link
                to="/"
                aria-label={lang === 'ur' ? 'ہوم پر واپس جائیں' : 'Back to home'}
                className="inline-flex items-center justify-center w-8 h-8 -ms-1 rounded-lg text-ink-strong active:bg-surface-tint shrink-0"
              >
                <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
              </Link>
            )}
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-ink-strong min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-line rounded-md"
            >
              <img
                src={ASSETS.logo}
                alt="Maza Wok emblem"
                className="w-8 h-8 rounded-full object-cover shrink-0 border border-line"
              />
              {isHome ? (
                <div className="min-w-0 leading-none">
                  <span className="font-display text-[17px] font-semibold tracking-tight block truncate">
                    Maza Wok
                  </span>
                  <span className="text-[10px] text-ink-muted font-latin block mt-0.5 truncate">
                    G-15 Markaz · Islamabad
                  </span>
                </div>
              ) : (
                <span className="font-display text-[17px] font-semibold tracking-tight truncate leading-snug">
                  {mobilePageTitle}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile right slot: compact language, compact theme, compact basket icon */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === 'en' ? 'Switch to Urdu' : 'Switch to English'}
              className="inline-flex items-center justify-center h-8 px-2 rounded-md border border-line bg-canvas text-ink-strong text-[11px] font-semibold active:bg-surface-tint transition-colors cursor-pointer whitespace-nowrap leading-none"
            >
              <span className={lang === 'en' ? 'leading-none' : 'font-latin leading-none'}>
                {lang === 'en' ? 'اردو' : 'EN'}
              </span>
            </button>
            <ThemeToggle variant="icon" />
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={
                cartCount > 0
                  ? `${t.order.yourOrder} (${cartCount})`
                  : t.order.yourOrder
              }
              className="relative inline-flex items-center justify-center w-8 h-8 rounded-md bg-flame text-white active:bg-flame-hover transition-colors cursor-pointer shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -end-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-band-deep dark:bg-white text-[#FAF7F0] dark:text-[#09090B] text-[10px] font-bold leading-[17px] text-center font-latin tabular-nums ring-2 ring-surface">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </button>
          </div>

          {/* Desktop Zone 1: Single-line brand mark */}
          <Link
            to="/"
            className="hidden md:inline-flex items-center gap-2.5 text-ink-strong whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-line rounded-md"
          >
            <img
              src={ASSETS.logo}
              alt="Maza Wok emblem"
              className="w-9 h-9 rounded-full object-cover shrink-0"
            />
            <span className="font-display text-xl font-semibold tracking-tight whitespace-nowrap shrink-0">
              Maza Wok
            </span>
          </Link>

          {/* Desktop Zone 2: 5 concise single-line text links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-nav"
          >
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-line ${
                  isActive(item.to)
                    ? 'text-ink-strong border-wine-line font-semibold'
                    : 'border-transparent hover:text-ink-strong hover:border-brand-line/40'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Zone 3: Single primary action */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-flame text-white text-sm font-semibold hover:bg-flame-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-strong"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">
                {cartCount > 0 ? `${t.nav.orderCta} · ${cartCount}` : t.nav.orderCta}
              </span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
};
