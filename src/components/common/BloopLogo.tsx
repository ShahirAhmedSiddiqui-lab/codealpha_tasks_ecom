import React from 'react';

interface BloopLogoProps {
  variant?: 'default' | 'white' | 'icon';
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BloopLogo({
  variant = 'default',
  showTagline = true,
  size = 'md',
  className = '',
}: BloopLogoProps) {
  const iconSize = size === 'sm' ? 36 : size === 'lg' ? 54 : 44;
  const wordmarkClass =
    size === 'sm'
      ? 'text-[22px]'
      : size === 'lg'
        ? 'text-[34px]'
        : 'text-[28px]';
  const taglineClass =
    size === 'sm'
      ? 'text-[10px]'
      : size === 'lg'
        ? 'text-[13px]'
        : 'text-[11px]';

  const textColor = variant === 'white' ? 'text-white' : 'text-[#0A1A3A]';
  const subColor = variant === 'white' ? 'text-slate-300' : 'text-[#0A1A3A]/80';

  const iconSvg = (
    <svg
      width={iconSize}
      height={iconSize}
      viewBox="0 0 72 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bloopTileGrad" x1="8" y1="10" x2="54" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1CE2E8" />
          <stop offset="55%" stopColor="#0EB4F5" />
          <stop offset="100%" stopColor="#1467E8" />
        </linearGradient>
        <linearGradient id="bloopBubbleGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3BE7F2" />
          <stop offset="100%" stopColor="#1570EC" />
        </linearGradient>
      </defs>

      {/* Main glossy bubble square */}
      <rect x="6" y="13" width="49" height="49" rx="16" fill="url(#bloopTileGrad)" />
      {/* Gloss arc inside bubble */}
      <path
        d="M14 27C15 20.5 21 17 29 17.5"
        stroke="white"
        strokeOpacity="0.45"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="42" cy="23" r="2.2" fill="white" fillOpacity="0.45" />
      <circle cx="12" cy="40" r="1.8" fill="white" fillOpacity="0.4" />

      {/* White shopping bag */}
      <path
        d="M23 30.5C23 24.7 26.2 21.5 30.5 21.5C34.8 21.5 38 24.7 38 30.5"
        stroke="white"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M18.5 31C18.5 29.6 19.6 28.5 21 28.5H40C41.4 28.5 42.5 29.6 42.5 31L44.2 50C44.4 52.3 42.6 54.2 40.3 54.2H20.7C18.4 54.2 16.6 52.3 16.8 50L18.5 31Z"
        fill="white"
      />
      {/* Bag handle rivets & playful drop detail */}
      <circle cx="24" cy="33" r="1.4" fill="#0EB4F5" />
      <circle cx="37" cy="33" r="1.4" fill="#0EB4F5" />
      <path
        d="M34.5 47.5C34.5 45.2 36.7 43.2 38.6 43.8C40.1 44.3 40.6 46.5 39.8 48.2C38.8 49.9 34.5 50.1 34.5 47.5Z"
        fill="#1486EC"
      />

      {/* Floating top-right bubbles & orange accent drops */}
      <circle cx="57" cy="21" r="6.8" fill="url(#bloopBubbleGrad)" />
      <path d="M54 18.5C54.8 17.5 56 17 57.5 17" stroke="white" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="49" cy="10" r="4.2" fill="url(#bloopBubbleGrad)" />
      <circle cx="62" cy="8.5" r="2" fill="#1CE2E8" />
      <circle cx="61.5" cy="34" r="3" fill="#FF9F5A" />
      <ellipse cx="59.5" cy="54" rx="2.6" ry="3.2" transform="rotate(20 59.5 54)" fill="#FF9F5A" />
    </svg>
  );

  if (variant === 'icon') {
    return <span className={`inline-flex items-center shrink-0 ${className}`}>{iconSvg}</span>;
  }

  return (
    <div className={`inline-flex flex-col items-start shrink-0 select-none ${className}`}>
      <div className="flex items-center gap-2">
        {iconSvg}
        <span
          className={`font-display font-bold tracking-tight leading-none ${wordmarkClass} ${textColor}`}
        >
          Bloop
        </span>
      </div>
      {showTagline && (
        <span className={`font-sans font-medium tracking-tight leading-tight mt-0.5 pl-1 ${taglineClass} ${subColor}`}>
          Bloop Karo, Shop Karo
        </span>
      )}
    </div>
  );
}
