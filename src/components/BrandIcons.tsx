import React, { useId } from 'react';

interface IconProps {
  className?: string;
}

export const WokIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3 12c0 4.4 4 7 9 7s9-2.6 9-7H3Z" />
    <path d="M21 12l2-1.5" />
    <path d="M8 8.5c0-1.5 1-2 1-3.5" />
    <path d="M12 8.5c0-1.8 1.2-2.3 1.2-4" />
    <path d="M16 8.5c0-1.5 1-2 1-3.5" />
  </svg>
);

export const WhatsAppIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M20.5 11.8a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 20.5 11.8Z" />
    <path d="M9.4 8.8c-.2-.5-.4-.5-.7-.5h-.5c-.2 0-.6.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.2.2 2 3.1 4.9 4.2 2.4.9 2.9.7 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.4l-1.8-.9c-.2-.1-.4-.1-.6.1-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.8-.7-1.4-1.6-1.6-1.9-.2-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2Z" />
  </svg>
);

export const WhatsAppBadgeIcon: React.FC<IconProps> = ({ className = 'w-7 h-7' }) => {
  const gradId = useId();
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64F77A" />
          <stop offset="55%" stopColor="#2ED24C" />
          <stop offset="100%" stopColor="#14B332" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="31" height="31" rx="7.5" fill={`url(#${gradId})`} />
      <g transform="translate(4, 4)">
        <path
          fill="#FFFFFF"
          d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.2h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.55-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.42-.14-.01-.31-.01-.47-.01-.17 0-.44.06-.66.31-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.57c.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.08.15-1.18-.07-.1-.23-.17-.48-.29Z"
        />
      </g>
    </svg>
  );
};

export const AssistantBadgeIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => {
  const gradId = useId();
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFB84D" />
          <stop offset="52%" stopColor="#F96B24" />
          <stop offset="100%" stopColor="#D63A0C" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="31" height="31" rx="7.5" fill={`url(#${gradId})`} />
      <path
        d="M8 1.5 H24 A6.5 6.5 0 0 1 30.5 8 V11 C24 9 8 9 1.5 11 V8 A6.5 6.5 0 0 1 8 1.5 Z"
        fill="#FFFFFF"
        fillOpacity="0.18"
      />
      {/* Puffy chef hat */}
      <circle cx="11.6" cy="9.4" r="2.7" fill="#FFFFFF" />
      <circle cx="16" cy="7.9" r="3.3" fill="#FFFFFF" />
      <circle cx="20.4" cy="9.4" r="2.7" fill="#FFFFFF" />
      <rect x="9.6" y="10.2" width="12.8" height="2.4" rx="1.1" fill="#FFFFFF" />
      {/* Cute bot ear nubs */}
      <rect x="4.5" y="17.2" width="2.4" height="4.8" rx="1.2" fill="#FFFFFF" />
      <rect x="25.1" y="17.2" width="2.4" height="4.8" rx="1.2" fill="#FFFFFF" />
      {/* Rounded speech-bubble bot head */}
      <rect x="6.5" y="13.6" width="19" height="12" rx="5.2" fill="#FFFFFF" />
      <path
        d="M10.4 24.6 L8.5 27.6 C8.2 28.0 8.6 28.4 9.1 28.1 L13.8 25.4 Z"
        fill="#FFFFFF"
      />
      {/* Warm visor with expressive eyes and smile */}
      <rect x="9.2" y="16.0" width="13.6" height="7.2" rx="3.6" fill="#9A2A07" />
      <circle cx="13.1" cy="19.1" r="1.45" fill="#FFFFFF" />
      <circle cx="18.9" cy="19.1" r="1.45" fill="#FFFFFF" />
      <path
        d="M14.2 21.15 Q16 22.55 17.8 21.15"
        fill="none"
        stroke="#FFE7C2"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const DumplingIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3 15.5c0-4.8 4-8.5 9-8.5s9 3.7 9 8.5c0 1.4-1.2 2.5-3 2.5H6c-1.8 0-3-1.1-3-2.5Z" />
    <path d="M8 7.8l1.2 2.7" />
    <path d="M12 7v3" />
    <path d="M16 7.8l-1.2 2.7" />
  </svg>
);

export const ChopsticksIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M4 19L19 4" />
    <path d="M7 20L21 9" />
  </svg>
);
