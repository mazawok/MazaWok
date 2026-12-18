import React, { useState } from 'react';
import { WokIcon } from './BrandIcons';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#234546] via-[#315D5E] to-[#1B3738] dark:from-[#16161B] dark:via-[#1D1D24] dark:to-[#101014] text-[#E6CF92] p-4 text-center ${className}`}
      >
        <WokIcon className="w-8 h-8 opacity-80 mb-2" />
        <span className="text-xs font-medium text-[#F6F3EC]/85 line-clamp-2 max-w-[18ch]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
