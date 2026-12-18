import React from 'react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/assets';
import { Link } from '../lib/router';

export const AboutPage: React.FC = () => {
  const { t } = useApp();

  return (
    <div className="bg-[#F6F3EC]">
      <section className="bg-[#1B3738] text-[#FAF7F0] py-14 md:py-20">
        <div className="max-w-6xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-start md:items-center gap-8">
          <img
            src={ASSETS.logo}
            alt="Maza Wok circular emblem with 玛扎炒锅 中泰餐厅"
            className="w-24 h-24 md:w-28 md:h-28 rounded-full shrink-0"
          />
          <div>
            <p className="text-sm text-[#F2E2B6] font-medium">玛扎炒锅 · 中泰餐厅</p>
            <h1 className="font-display text-3xl md:text-5xl font-semibold mt-1 tracking-tight">
              {t.about.heading}
            </h1>
            <p className="mt-3 text-base md:text-lg text-[#D7E2E0] max-w-2xl leading-relaxed">
              {t.about.lead}
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 md:px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <h2 className="font-display text-3xl font-semibold text-[#1B3738]">
            {t.about.storyTitle}
          </h2>
          <p className="mt-4 text-base text-[#4A5656] leading-relaxed">{t.about.storyP1}</p>
          <p className="mt-4 text-base text-[#4A5656] leading-relaxed">{t.about.storyP2}</p>
        </div>
        <div className="lg:col-span-6 overflow-hidden rounded-xl">
          <SafeImage
            src={ASSETS.heroWok}
            alt="Wok cooking at Maza Wok kitchen"
            className="w-full h-full aspect-[4/3] lg:aspect-auto object-cover"
          />
        </div>
      </section>

      <section className="bg-[#315D5E] text-[#FAF7F0] py-16 md:py-24">
        <div className="max-w-6xl mx-auto px-4 md:px-6">
          <h2 className="font-display text-3xl font-semibold mb-10">{t.about.craftTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {t.about.craftPoints.map((pt, idx) => (
              <div key={pt.title} className="pt-5 border-t border-white/20">
                <h3 className="font-display text-xl font-semibold text-[#F2E2B6]">
                  0{idx + 1}. {pt.title}
                </h3>
                <p className="mt-2.5 text-sm md:text-base text-[#E2ECEA] leading-relaxed">
                  {pt.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 md:px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
        <div className="lg:col-span-7 overflow-hidden rounded-xl order-2 lg:order-1">
          <SafeImage
            src={ASSETS.interior}
            alt="Maza Wok café dining room in G-15 Markaz"
            className="w-full h-full aspect-[16/10] lg:aspect-auto object-cover"
          />
        </div>
        <div className="lg:col-span-5 flex flex-col justify-center order-1 lg:order-2">
          <h2 className="font-display text-3xl font-semibold text-[#1B3738]">
            {t.about.ambienceTitle}
          </h2>
          <p className="mt-4 text-base text-[#4A5656] leading-relaxed">{t.about.ambienceBody}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/menu"
              className="px-5 py-2.5 rounded-lg bg-[#C24112] text-white text-sm font-semibold hover:bg-[#A4350C] transition-colors"
            >
              {t.about.ctaMenu}
            </Link>
            <Link
              to="/reservations"
              className="px-5 py-2.5 rounded-lg border border-[#315D5E]/40 text-[#1B3738] text-sm font-semibold hover:bg-[#E9F0EF] transition-colors"
            >
              {t.about.ctaReserve}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
