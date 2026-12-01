import React from 'react';
import { Heart } from 'lucide-react';

export function BoardMascot() {
  return (
    <div className="relative inline-flex items-center justify-center animate-float-slow select-none">
      <svg
        className="w-7 h-7 text-blue-500 -mr-1 -mt-6"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M22 10L12 6M20 17L8 17M22 24L13 28"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>

      <svg
        className="w-28 h-28 sm:w-32 sm:h-32 drop-shadow-md"
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M24 52C24 28 40 16 60 16C80 16 96 28 96 52V92C96 96 91 98 87 95L80 89C77 86 73 86 70 89L64 95C61 98 59 98 56 95L50 89C47 86 43 86 40 89L33 95C29 98 24 96 24 92V52Z"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <ellipse cx="45" cy="54" rx="7.5" ry="9" fill="#0F172A" />
        <ellipse cx="75" cy="54" rx="7.5" ry="9" fill="#0F172A" />
        <circle cx="42.5" cy="50.5" r="2.6" fill="#FFFFFF" />
        <circle cx="72.5" cy="50.5" r="2.6" fill="#FFFFFF" />
        <circle cx="47.5" cy="57.5" r="1.4" fill="#60A5FA" />
        <circle cx="77.5" cy="57.5" r="1.4" fill="#60A5FA" />
        <ellipse cx="35" cy="64" rx="4.5" ry="2.6" fill="#FDA4AF" />
        <ellipse cx="85" cy="64" rx="4.5" ry="2.6" fill="#FDA4AF" />
        <path
          d="M55 64C57 67 63 67 65 64"
          stroke="#0F172A"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      <div className="-ml-2 -mt-12 bg-white border-2 border-blue-500 rounded-2xl rounded-bl-sm px-2.5 py-1.5 shadow-sm animate-float-reverse">
        <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
      </div>
    </div>
  );
}

export function MiniBoardBuddy({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg
      className={`${className} shrink-0 select-none animate-float-slow`}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M24 52C24 28 40 16 60 16C80 16 96 28 96 52V92C96 96 91 98 87 95L80 89C77 86 73 86 70 89L64 95C61 98 59 98 56 95L50 89C47 86 43 86 40 89L33 95C29 98 24 96 24 92V52Z"
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <ellipse cx="45" cy="54" rx="7.5" ry="9" fill="#0F172A" />
      <ellipse cx="75" cy="54" rx="7.5" ry="9" fill="#0F172A" />
      <circle cx="42.5" cy="50.5" r="2.8" fill="#FFFFFF" />
      <circle cx="72.5" cy="50.5" r="2.8" fill="#FFFFFF" />
      <ellipse cx="35" cy="64" rx="4.5" ry="2.6" fill="#FDA4AF" />
      <ellipse cx="85" cy="64" rx="4.5" ry="2.6" fill="#FDA4AF" />
      <path
        d="M55 64C57 67 63 67 65 64"
        stroke="#0F172A"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HorizonScenery() {
  return (
    <>
      <svg
        className="hidden sm:block absolute top-16 left-[8%] w-24 h-12 text-blue-50 animate-float-slow pointer-events-none"
        viewBox="0 0 120 60"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M25 50H95C105 50 112 43 112 34C112 26 106 20 98 19C95 9 85 2 73 2C60 2 49 10 47 22C45 21 42 20 39 20C28 20 19 29 19 40C19 46 21 50 25 50Z" />
      </svg>

      <svg
        className="hidden sm:block absolute top-14 right-[9%] w-28 h-14 text-blue-50 animate-float-reverse pointer-events-none"
        viewBox="0 0 120 60"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M25 50H95C105 50 112 43 112 34C112 26 106 20 98 19C95 9 85 2 73 2C60 2 49 10 47 22C45 21 42 20 39 20C28 20 19 29 19 40C19 46 21 50 25 50Z" />
      </svg>

      <svg
        className="hidden md:block absolute bottom-2 left-4 w-44 h-28 pointer-events-none"
        viewBox="0 0 180 110"
        fill="none"
        aria-hidden="true"
      >
        <path d="M0 110C25 75 65 70 110 110H0Z" fill="#93C5FD" opacity="0.5" />
        <rect x="38" y="64" width="6" height="24" rx="2" fill="#1E3A8A" />
        <circle cx="41" cy="54" r="16" fill="#2563EB" />
        <circle cx="31" cy="60" r="11" fill="#3B82F6" />
        <rect x="70" y="72" width="5" height="18" rx="2" fill="#1E3A8A" />
        <circle cx="72.5" cy="65" r="12" fill="#60A5FA" />
      </svg>

      <svg
        className="hidden md:block absolute bottom-2 right-4 w-48 h-28 pointer-events-none"
        viewBox="0 0 190 110"
        fill="none"
        aria-hidden="true"
      >
        <path d="M70 110C105 60 155 60 190 110H70Z" fill="#93C5FD" opacity="0.55" />
        <line
          x1="138"
          y1="40"
          x2="138"
          y2="74"
          stroke="#0F172A"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path d="M138 41L158 47L138 53V41Z" fill="#F43F5E" />
        <circle cx="105" cy="78" r="11" fill="#3B82F6" />
      </svg>
    </>
  );
}
