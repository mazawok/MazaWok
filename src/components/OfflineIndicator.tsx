import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const OfflineIndicator: React.FC = () => {
  const { lang } = useApp();
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-fab start-3 md:start-4 z-40 inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-band-deep text-[#FAF7F0] border border-[#E6CF92]/35 shadow-lg text-xs font-medium max-w-[calc(100vw-11.25rem)] sm:max-w-sm"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#E6CF92] shrink-0" />
      <span className="truncate">
        {lang === 'ur'
          ? 'آپ آف لائن ہیں — محفوظ شدہ مینو دستیاب ہے'
          : 'You are offline — browsing saved menu'}
      </span>
    </div>
  );
};
