import React, { useState } from 'react';
import { Globe, Menu, ShoppingBag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/assets';
import { Link, useRouter } from '../lib/router';

export const Header: React.FC = () => {
  const { t, lang, toggleLang, settings, cartCount, setCartDrawerOpen } = useApp();
  const { path } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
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

  return (
    <>
      {/* Static (non-sticky) desktop announcement & language utility strip */}
      <div className="hidden md:block bg-[#1B3738] text-[#F2E2B6] border-b border-white/10">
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
          <div className="flex items-center gap-4 shrink-0">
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
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 text-[#F6F3EC] hover:text-[#E6CF92] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'اردو' : 'English'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Strict 3-zone sticky top bar */}
      <header className="sticky top-0 z-40 bg-[#FCFBF8]/95 backdrop-blur-sm border-b border-[#DED8CA]">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand mark */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="inline-flex items-center gap-2.5 text-[#1B3738] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#315D5E] rounded-md"
          >
            <img
              src={ASSETS.logo}
              alt="Maza Wok emblem"
              className="w-9 h-9 rounded-full object-cover shrink-0"
            />
            <span className="font-display text-lg md:text-xl font-semibold tracking-tight whitespace-nowrap shrink-0">
              Maza Wok
            </span>
          </Link>

          {/* Zone 2: 5 concise single-line text links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#374646]"
          >
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#315D5E] ${
                  isActive(item.to)
                    ? 'text-[#1B3738] border-[#6E1F2A] font-semibold'
                    : 'border-transparent hover:text-[#1B3738] hover:border-[#315D5E]/40'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Single primary action (+ mobile menu trigger) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C24112] text-white text-sm font-semibold hover:bg-[#A4350C] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3738]"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">
                {cartCount > 0 ? `${t.nav.orderCta} · ${cartCount}` : t.nav.orderCta}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#1B3738] hover:bg-[#E9F0EF] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile slide-down drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#DED8CA] bg-[#FCFBF8] px-4 py-4">
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2.5 rounded-lg text-base font-medium transition-colors ${
                    isActive(item.to)
                      ? 'bg-[#E9F0EF] text-[#1B3738] font-semibold'
                      : 'text-[#374646] hover:bg-[#F6F3EC]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/order"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-base font-medium text-[#374646] hover:bg-[#F6F3EC]"
              >
                {t.nav.order}
              </Link>
              <Link
                to="/reservations"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-base font-medium text-[#374646] hover:bg-[#F6F3EC]"
              >
                {t.nav.reservations}
              </Link>
            </nav>
            <div className="mt-3 pt-3 border-t border-[#DED8CA] flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  toggleLang();
                  setMobileOpen(false);
                }}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#DED8CA] text-sm font-medium text-[#1B3738] hover:bg-[#F6F3EC] cursor-pointer"
              >
                <Globe className="w-4 h-4" />
                <span>{lang === 'en' ? 'اردو میں دیکھیں' : 'Switch to English'}</span>
              </button>
              <span className="text-xs text-[#4A5656] font-latin tabular-nums">
                {settings.phonePrimary}
              </span>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
