import React from 'react';

export const Logo: React.FC = () => {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-7 h-7 shrink-0"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill="#0C0C10" />
        <circle cx="18" cy="18" r="10" stroke="#E4E6EB" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="2.5 2.5" />
        <path
          d="M18 7L20.5 15.5L29 18L20.5 20.5L18 29L15.5 20.5L7 18L15.5 15.5L18 7Z"
          fill="#6A2444"
        />
        <circle cx="18" cy="18" r="2.5" fill="#FFFFFF" />
      </svg>
      <span className="font-display font-extrabold text-lg tracking-wide uppercase text-sq-ink">
        SIDEQUEST
      </span>
    </div>
  );
};
