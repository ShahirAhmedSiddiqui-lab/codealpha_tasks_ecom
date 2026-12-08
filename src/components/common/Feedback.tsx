import React, { useEffect, useState } from 'react';

interface CountdownTimerProps {
  targetIso: string;
}

export function CountdownTimer({ targetIso }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState({ h: '08', m: '23', s: '45' });

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
      const totalSeconds = Math.floor(diff / 1000);
      const h = Math.floor(totalSeconds / 3600);
      const m = Math.floor((totalSeconds % 3600) / 60);
      const s = totalSeconds % 60;
      setTimeLeft({
        h: String(h).padStart(2, '0'),
        m: String(m).padStart(2, '0'),
        s: String(s).padStart(2, '0'),
      });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  return (
    <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#FF8A00] bg-white px-2.5 py-1 rounded-lg border border-[#FF8A00]/25 shadow-xs tabular-nums text-sm">
      <span>{timeLeft.h}h</span>
      <span className="text-[#FF8A00]/50">:</span>
      <span>{timeLeft.m}m</span>
      <span className="text-[#FF8A00]/50">:</span>
      <span key={timeLeft.s} className="inline-block min-w-[2.1ch] text-center">
        {timeLeft.s}s
      </span>
    </span>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-[#E5E9F0] p-4">
      <div className="aspect-square rounded-xl bg-slate-100 bloop-shimmer mb-3" />
      <div className="h-4 bg-slate-200/80 rounded bloop-shimmer w-3/4 mb-2" />
      <div className="h-3 bg-slate-100 rounded bloop-shimmer w-1/2 mb-3" />
      <div className="h-5 bg-slate-200/80 rounded bloop-shimmer w-1/3 mb-3" />
      <div className="flex items-center justify-between">
        <div className="h-6 bg-slate-100 rounded-full bloop-shimmer w-16" />
        <div className="w-10 h-10 bg-slate-200/80 rounded-full bloop-shimmer" />
      </div>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-[#F5F7FA] rounded-2xl border border-[#E5E9F0] bloop-reveal">
      <svg width="88" height="88" viewBox="0 0 88 88" fill="none" className="mb-4" aria-hidden="true">
        <circle cx="44" cy="44" r="36" fill="#E6F0FF" />
        <circle cx="66" cy="20" r="8" fill="#00C6FF" fillOpacity="0.35" className="bloop-float-slow" />
        <circle cx="22" cy="64" r="5" fill="#FF8A00" fillOpacity="0.35" className="bloop-float-slow-alt" />
        <path
          d="M30 35H58L60 59C60.2 61.2 58.4 63 56.2 63H31.8C29.6 63 27.8 61.2 28 59L30 35Z"
          fill="white"
          stroke="#1E6BFF"
          strokeWidth="2.5"
        />
        <path
          d="M37 35V31C37 27.1 40.1 24 44 24C47.9 24 51 27.1 51 31V35"
          stroke="#1E6BFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <h3 className="font-display font-semibold text-lg text-[#0A1A3A]">{title}</h3>
      <p className="text-sm text-slate-600 mt-1 max-w-sm">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 px-6 h-11 rounded-xl bloop-gradient bloop-gradient-hover bloop-btn-press text-white font-semibold text-sm cursor-pointer shadow-sm"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
