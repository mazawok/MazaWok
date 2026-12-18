import React from 'react';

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
