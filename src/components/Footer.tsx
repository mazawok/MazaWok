import React from 'react';
import { Globe, Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/assets';
import { formatPhoneTel, formatTime12h, getOpenStatus } from '../lib/helpers';
import { Link } from '../lib/router';
import { WhatsAppIcon } from './BrandIcons';
import { PWAInstallButton } from './PWAInstallButton';
import { ThemeToggle } from './ThemeToggle';

export const Footer: React.FC = () => {
  const { t, lang, toggleLang, settings } = useApp();
  const status = getOpenStatus(settings.openTime, settings.closeTime, settings.closedDay);

  const socials = [
    { label: 'Instagram', url: settings.instagramUrl },
    { label: 'Facebook', url: settings.facebookUrl },
    { label: 'TikTok', url: settings.tiktokUrl },
  ].filter((s) => Boolean(s.url && s.url.startsWith('https://')));

  const year = new Date().getFullYear();

  return (
    <footer className="bg-band-deep text-[#E6ECEB] border-t border-transparent dark:border-line pb-[calc(9.5rem+env(safe-area-inset-bottom,0px))] md:pb-0">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 md:py-14 grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10">
        {/* Brand column */}
        <div className="md:col-span-4 space-y-4">
          <div className="flex items-center gap-4">
            <img
              src={ASSETS.logo}
              alt="Maza Wok circular emblem with Chinese characters 玛扎炒锅 中泰餐厅"
              className="w-16 h-16 rounded-full shrink-0"
            />
            <div>
              <p className="font-display text-xl font-semibold text-[#FAF7F0]">Maza Wok</p>
              <p className="text-xs text-[#E6CF92] tracking-wide">
                Chinese &amp; Thai Café · 玛扎炒锅
              </p>
            </div>
          </div>
          <p className="text-sm text-[#D1DEDC] leading-relaxed max-w-xs">{t.footer.tagline}</p>
        </div>

        {/* Explore */}
        <div className="md:col-span-2">
          <h2 className="text-sm font-semibold text-[#F2E2B6] mb-3 md:mb-4">{t.footer.quickLinks}</h2>
          <ul className="grid grid-cols-2 sm:grid-cols-3 md:block gap-x-4 gap-y-2 md:space-y-2.5 text-sm text-[#D1DEDC]">
            <li>
              <Link to="/menu" className="hover:text-white transition-colors">
                {t.nav.menu}
              </Link>
            </li>
            <li>
              <Link to="/order" className="hover:text-white transition-colors">
                {t.nav.order}
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-white transition-colors">
                {t.nav.about}
              </Link>
            </li>
            <li>
              <Link to="/gallery" className="hover:text-white transition-colors">
                {t.nav.gallery}
              </Link>
            </li>
            <li>
              <Link to="/reservations" className="hover:text-white transition-colors">
                {t.nav.reservations}
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white transition-colors">
                {t.nav.contact}
              </Link>
            </li>
          </ul>
        </div>

        {/* Visit & Call */}
        <div className="md:col-span-3">
          <h2 className="text-sm font-semibold text-[#F2E2B6] mb-4">{t.footer.visitUs}</h2>
          <ul className="space-y-3 text-sm text-[#D1DEDC]">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#E6CF92] shrink-0 mt-1" />
              <span>{lang === 'ur' ? settings.addressUr || settings.address : settings.address}</span>
            </li>
            <li className="flex items-start gap-2.5 font-latin tabular-nums">
              <Phone className="w-4 h-4 text-[#E6CF92] shrink-0 mt-1" />
              <div className="flex flex-col gap-0.5">
                <a href={formatPhoneTel(settings.phonePrimary)} className="hover:text-white">
                  {settings.phonePrimary}
                </a>
                {settings.phoneSecondary && (
                  <a href={formatPhoneTel(settings.phoneSecondary)} className="hover:text-white">
                    {settings.phoneSecondary}
                  </a>
                )}
              </div>
            </li>
            <li className="flex items-start gap-2.5 font-latin">
              <Mail className="w-4 h-4 text-[#E6CF92] shrink-0 mt-1" />
              <div className="flex flex-col gap-0.5 break-all">
                <a href={`mailto:${settings.emailPrimary}`} className="hover:text-white">
                  {settings.emailPrimary}
                </a>
                {settings.emailSecondary && (
                  <a href={`mailto:${settings.emailSecondary}`} className="hover:text-white">
                    {settings.emailSecondary}
                  </a>
                )}
              </div>
            </li>
          </ul>
        </div>

        {/* Hours & Social */}
        <div className="md:col-span-3">
          <h2 className="text-sm font-semibold text-[#F2E2B6] mb-4">{t.footer.connect}</h2>
          <p className="text-sm text-[#FAF7F0] font-medium">
            {status.isClosedDay
              ? t.status.closedToday
              : status.isOpen
                ? `${t.status.openNow} · ${t.status.closesAt} ${status.nextLabel}`
                : `${t.status.closedNow} · ${t.status.opensAt} ${status.nextLabel}`}
          </p>
          <p className="text-sm text-[#D1DEDC] mt-1 font-latin tabular-nums">
            {formatTime12h(settings.openTime)} – {formatTime12h(settings.closeTime)} (PKT)
          </p>
          <p className="text-xs text-[#C2D2D0] mt-1">
            {settings.closedDay === 'None'
              ? t.contact.daily
              : `${t.contact.closedOn}: ${settings.closedDay}`}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
            <a
              href={`https://wa.me/${settings.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#F2E2B6] hover:text-white transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D1DEDC] hover:text-white transition-colors"
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom quiet bar */}
      <div className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#C2D2D0]">
          <p>
            © {year} Maza Wok – Chinese &amp; Thai Café. {t.footer.rights}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 md:pe-44 2xl:pe-0">
            <PWAInstallButton variant="utility" />
            <ThemeToggle variant="utility" />
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t.footer.languageLabel}</span>
            </button>
            <Link to="/privacy" className="hover:text-white transition-colors">
              {t.nav.privacy}
            </Link>
            <Link to="/admin" className="hover:text-white transition-colors">
              {t.footer.staffLogin}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
