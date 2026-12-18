import React from 'react';
import { Images, MapPin, Phone, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Link, useRouter } from '../lib/router';

export const MobileStickyBar: React.FC = () => {
  const { lang, cartCount } = useApp();
  const { path, hash } = useRouter();

  const isMenu = path.startsWith('/menu');
  const isGallery = path.startsWith('/gallery');
  const isOrder = path.startsWith('/order');
  const isLocation = path.startsWith('/contact') && hash === 'location';
  const isContact = path.startsWith('/contact') && hash !== 'location';

  const tabs = [
    {
      key: 'menu',
      to: '/menu',
      hash: undefined,
      label: lang === 'ur' ? 'مینو' : 'Menu',
      icon: UtensilsCrossed,
      active: isMenu,
      badge: 0,
      isPrimary: false,
    },
    {
      key: 'gallery',
      to: '/gallery',
      hash: undefined,
      label: lang === 'ur' ? 'گیلری' : 'Gallery',
      icon: Images,
      active: isGallery,
      badge: 0,
      isPrimary: false,
    },
    {
      key: 'order',
      to: '/order',
      hash: undefined,
      label: lang === 'ur' ? 'آرڈر' : 'Order',
      icon: ShoppingBag,
      active: isOrder,
      badge: cartCount,
      isPrimary: true,
    },
    {
      key: 'location',
      to: '/contact',
      hash: 'location',
      label: lang === 'ur' ? 'لوکیشن' : 'Location',
      icon: MapPin,
      active: isLocation,
      badge: 0,
      isPrimary: false,
    },
    {
      key: 'contact',
      to: '/contact',
      hash: undefined,
      label: lang === 'ur' ? 'رابطہ' : 'Contact',
      icon: Phone,
      active: isContact,
      badge: 0,
      isPrimary: false,
    },
  ] as const;

  return (
    <nav
      aria-label={lang === 'ur' ? 'موبائل ایپ نیویگیشن' : 'Mobile app navigation'}
      className="md:hidden fixed bottom-dock inset-x-3 z-40 rounded-2xl bg-surface/95 backdrop-blur-xl border border-line shadow-[0_8px_28px_rgba(16,34,35,0.18)] dark:shadow-[0_10px_32px_rgba(0,0,0,0.68)]"
    >
      <div className="h-[60px] px-1 grid grid-cols-5 items-center gap-0.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.key}
              to={tab.to}
              hash={tab.hash}
              aria-current={tab.active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[48px] rounded-xl active:scale-95 transition-all select-none ${
                tab.active
                  ? 'bg-brand-btn/10 dark:bg-white/10 text-ink-strong'
                  : 'text-ink-muted hover:text-ink-strong'
              }`}
            >
              <span
                className={`relative inline-flex items-center justify-center transition-colors ${
                  tab.isPrimary
                    ? tab.active
                      ? 'w-8 h-7 rounded-lg bg-flame text-white shadow-xs'
                      : 'w-8 h-7 rounded-lg bg-flame/12 text-flame'
                    : ''
                }`}
              >
                <Icon
                  className={`${tab.isPrimary ? 'w-[18px] h-[18px]' : 'w-[20px] h-[20px]'} ${
                    tab.active && !tab.isPrimary ? 'text-flame stroke-[2.25]' : 'stroke-[1.85]'
                  }`}
                />
                {tab.badge > 0 && (
                  <span className="absolute -top-1.5 -end-2 min-w-[16px] h-4 px-1 rounded-full bg-band-deep dark:bg-white text-[#FAF7F0] dark:text-[#09090B] text-[9.5px] font-bold leading-4 text-center font-latin tabular-nums ring-[1.5px] ring-surface">
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
              </span>
              <span
                className={`whitespace-nowrap ${
                  lang === 'ur'
                    ? 'text-[10px] leading-[1.35] mt-0'
                    : 'text-[10px] tracking-tight leading-none mt-1'
                } ${tab.active ? 'font-bold text-ink-strong' : 'font-medium'}`}
              >
                {tab.label}
              </span>
              {tab.active && !tab.isPrimary && (
                <span
                  aria-hidden="true"
                  className="w-3.5 h-[2px] rounded-full bg-flame mt-0.5"
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
