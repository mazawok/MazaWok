import React from 'react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/assets';
import { Link } from '../lib/router';

export const NotFoundPage: React.FC = () => {
  const { t } = useApp();
  return (
    <div className="bg-canvas min-h-[70vh] flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full text-center">
        <img
          src={ASSETS.logo}
          alt="Maza Wok"
          className="w-20 h-20 rounded-full mx-auto mb-5"
        />
        <p className="text-sm font-semibold text-wine-ink font-latin">404</p>
        <h1 className="font-display text-3xl font-semibold text-ink-strong mt-1">
          {t.notFound.heading}
        </h1>
        <p className="mt-3 text-base text-ink-muted">{t.notFound.body}</p>
        <div className="mt-7 flex items-center justify-center gap-3">
          <Link
            to="/"
            className="px-5 py-2.5 rounded-lg bg-brand-btn text-white text-sm font-semibold hover:bg-brand-hover"
          >
            {t.notFound.backHome}
          </Link>
          <Link
            to="/menu"
            className="px-5 py-2.5 rounded-lg border border-brand-line/40 text-ink-strong text-sm font-semibold hover:bg-surface-tint"
          >
            {t.notFound.viewMenu}
          </Link>
        </div>
      </div>
    </div>
  );
};
