import React from 'react';

export function UnnatiLogo({ size = 34, showWordmark = true, showTagline = false, light = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`flex items-center justify-center rounded-[11px] shrink-0 ${
          light ? 'bg-white text-primary' : 'bg-primary text-white shadow-sm'
        }`}
        style={{ width: size, height: size }}
      >
        <svg
          width={Math.round(size * 0.62)}
          height={Math.round(size * 0.62)}
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Open book base */}
          <path
            d="M3.5 21.5C7.2 19.6 10.6 19.6 14 21.5C17.4 19.6 20.8 19.6 24.5 21.5V9.5C20.8 7.8 17.4 7.8 14 9.5C10.6 7.8 7.2 7.8 3.5 9.5V21.5Z"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M14 9.5V21.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          {/* Upward growth arrow / sprout */}
          <path
            d="M14 14.5V4.5M14 4.5L10.2 8.2M14 4.5L17.8 8.2"
            stroke={light ? '#176B50' : '#F4B860'}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-extrabold tracking-tight text-[19px] ${
              light ? 'text-white' : 'text-text-primary'
            }`}
          >
            UNNATI
          </span>
          {showTagline && (
            <span className={`text-[11px] font-medium mt-0.5 ${light ? 'text-white/80' : 'text-text-secondary'}`}>
              Learn Smarter. Grow Further.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
