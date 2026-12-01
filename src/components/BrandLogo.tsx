import React from 'react';

interface BrandLogoProps {
  accentClass?: string;
  size?: 'sm' | 'md';
}

export default function BrandLogo({
  accentClass = 'text-blue-600',
  size = 'md',
}: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg sm:text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        className={`${iconSize} ${accentClass} shrink-0`}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="32" height="32" rx="10" fill="currentColor" />
        {/* Playful folded page / board card */}
        <path
          d="M11 10.5C11 9.67157 11.6716 9 12.5 9H21L25 13V25.5C25 26.3284 24.3284 27 23.5 27H12.5C11.6716 27 11 26.3284 11 25.5V10.5Z"
          fill="white"
        />
        <path d="M21 9L25 13H22C21.4477 13 21 12.5523 21 12V9Z" fill="#CBD5E1" />
        {/* Crisp checkmark */}
        <path
          d="M14.5 19.2L17 21.7L21.8 16.5"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={`${textSize} font-bold tracking-tight text-slate-900`}>
        Save My Boards
      </span>
    </div>
  );
}
