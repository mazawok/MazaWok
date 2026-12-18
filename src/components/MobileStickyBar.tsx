import React from 'react';
import { Navigation, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { buildWhatsAppUrl, formatPhoneTel, getDirectionsUrl } from '../lib/helpers';
import { WhatsAppIcon } from './BrandIcons';

export const MobileStickyBar: React.FC = () => {
  const { t, settings } = useApp();
  const waHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Assalam-o-Alaikum Maza Wok! I would like to place an order.',
  );
  const dirHref = getDirectionsUrl(settings.address);

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-[#1B3738] border-t border-white/15 grid grid-cols-3 divide-x divide-white/15">
      <a
        href={formatPhoneTel(settings.phonePrimary)}
        className="flex items-center justify-center gap-1.5 text-sm font-medium text-[#FAF7F0] active:bg-[#264B4C]"
      >
        <Phone className="w-4 h-4 text-[#E6CF92]" />
        <span>{t.mobileBar.call}</span>
      </a>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-1.5 text-sm font-semibold bg-[#C24112] text-white active:bg-[#A4350C]"
      >
        <WhatsAppIcon className="w-4 h-4" />
        <span>{t.mobileBar.whatsapp}</span>
      </a>
      <a
        href={dirHref}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-1.5 text-sm font-medium text-[#FAF7F0] active:bg-[#264B4C]"
      >
        <Navigation className="w-4 h-4 text-[#E6CF92]" />
        <span>{t.mobileBar.directions}</span>
      </a>
    </div>
  );
};
