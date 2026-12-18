import React from 'react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/assets';
import { Link } from '../lib/router';

export const NotFoundPage: React.FC = () => {
  const { t } = useApp();
  return (
    <div className="bg-[#F6F3EC] min-h-[70vh] flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full text-center">
        <img
          src={ASSETS.logo}
          alt="Maza Wok"
          className="w-20 h-20 rounded-full mx-auto mb-5"
        />
        <p className="text-sm font-semibold text-[#6E1F2A] font-latin">404</p>
        <h1 className="font-display text-3xl font-semibold text-[#1B3738] mt-1">
          {t.notFound.heading}
        </h1>
        <p className="mt-3 text-base text-[#4A5656]">{t.notFound.body}</p>
        <div className="mt-7 flex items-center justify-center gap-3">
          <Link
            to="/"
            className="px-5 py-2.5 rounded-lg bg-[#315D5E] text-white text-sm font-semibold hover:bg-[#264B4C]"
          >
            {t.notFound.backHome}
          </Link>
          <Link
            to="/menu"
            className="px-5 py-2.5 rounded-lg border border-[#315D5E]/40 text-[#1B3738] text-sm font-semibold hover:bg-[#E9F0EF]"
          >
            {t.notFound.viewMenu}
          </Link>
        </div>
      </div>
    </div>
  );
};
