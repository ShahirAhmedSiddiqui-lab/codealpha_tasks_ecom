import React, { useState } from 'react';
import {
  Smartphone,
  Headphones,
  Shirt,
  Lamp,
  Sparkles,
  ShoppingBasket,
  Watch,
  BatteryCharging,
  Keyboard,
  Mouse,
  Coffee,
  Package,
} from 'lucide-react';

interface ProductImageProps {
  src?: string;
  alt: string;
  category?: string;
  className?: string;
  priority?: boolean;
  lazy?: boolean;
}

function renderSvgToken(token: string) {
  const key = token.replace('svg:', '');

  switch (key) {
    case 'smartphone-obsidian':
    case 'smartphone-azure': {
      const accent = key === 'smartphone-azure' ? '#1E6BFF' : '#0A1A3A';
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="62" y="20" width="76" height="160" rx="16" fill={accent} />
          <rect x="67" y="26" width="66" height="148" rx="12" fill="url(#phoneGrad)" />
          <defs>
            <linearGradient id="phoneGrad" x1="67" y1="26" x2="133" y2="174" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E6BFF" />
              <stop offset="50%" stopColor="#00C6FF" />
              <stop offset="100%" stopColor="#0A1A3A" />
            </linearGradient>
          </defs>
          <rect x="87" y="31" width="26" height="6" rx="3" fill="#0A1A3A" />
          <circle cx="100" cy="96" r="24" fill="white" fillOpacity="0.16" />
          <circle cx="100" cy="96" r="12" fill="white" fillOpacity="0.28" />
        </svg>
      );
    }
    case 'powerbank':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="58" y="34" width="84" height="132" rx="16" fill="#0A1A3A" />
          <rect x="64" y="40" width="72" height="120" rx="12" fill="#1E293B" />
          <circle cx="100" cy="98" r="26" stroke="#00C6FF" strokeWidth="5" fill="none" />
          <path d="M103 83L92 100H101L97 114L109 96H100L103 83Z" fill="#00C6FF" />
        </svg>
      );
    case 'screen-guard':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="62" y="24" width="76" height="152" rx="14" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="3" />
          <path d="M74 44L126 140" stroke="white" strokeWidth="8" strokeLinecap="round" strokeOpacity="0.8" />
          <path d="M90 38L128 106" stroke="white" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.6" />
        </svg>
      );
    case 'car-mount':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <circle cx="100" cy="146" r="24" fill="#0A1A3A" />
          <path d="M100 140V96" stroke="#334155" strokeWidth="12" strokeLinecap="round" />
          <rect x="58" y="42" width="84" height="62" rx="12" fill="#1E293B" />
          <rect x="74" y="52" width="52" height="42" rx="6" fill="#1E6BFF" fillOpacity="0.25" />
        </svg>
      );
    case 'headphones':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <path d="M46 112C46 66 70 40 100 40C130 40 154 66 154 112" stroke="#0A1A3A" strokeWidth="14" strokeLinecap="round" fill="none" />
          <rect x="34" y="98" width="28" height="54" rx="14" fill="#1E293B" />
          <rect x="138" y="98" width="28" height="54" rx="14" fill="#1E293B" />
          <rect x="44" y="106" width="10" height="38" rx="5" fill="#1E6BFF" />
          <rect x="146" y="106" width="10" height="38" rx="5" fill="#1E6BFF" />
        </svg>
      );
    case 'keyboard':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="22" y="64" width="156" height="74" rx="12" fill="#0A1A3A" />
          <rect x="30" y="72" width="140" height="58" rx="8" fill="#F1F5F9" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={`r1-${i}`} x={35 + i * 19} y="78" width="15" height="13" rx="3" fill={i === 0 ? '#1E6BFF' : '#CBD5E1'} />
          ))}
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={`r2-${i}`} x={35 + i * 19} y="95" width="15" height="13" rx="3" fill="#CBD5E1" />
          ))}
          <rect x="64" y="112" width="72" height="12" rx="3" fill="#94A3B8" />
        </svg>
      );
    case 'mouse':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="64" y="34" width="72" height="132" rx="36" fill="#0A1A3A" />
          <path d="M100 34V82" stroke="#334155" strokeWidth="2.5" />
          <rect x="95" y="52" width="10" height="22" rx="5" fill="#00C6FF" />
        </svg>
      );
    case 'usb-hub':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <path d="M34 100H68" stroke="#64748B" strokeWidth="8" strokeLinecap="round" />
          <rect x="66" y="72" width="106" height="56" rx="10" fill="#334155" />
          <rect x="80" y="88" width="18" height="24" rx="3" fill="#0A1A3A" />
          <rect x="108" y="88" width="18" height="24" rx="3" fill="#0A1A3A" />
          <rect x="136" y="92" width="22" height="16" rx="3" fill="#00C6FF" />
        </svg>
      );
    case 'hoodie':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <path d="M70 42C70 28 130 28 130 42L162 66L146 106L134 94V162H66V94L54 106L38 66L70 42Z" fill="#0A1A3A" />
          <path d="M78 46C86 58 114 58 122 46" stroke="#1E6BFF" strokeWidth="4" fill="none" />
          <rect x="78" y="114" width="44" height="28" rx="6" fill="#1E293B" />
        </svg>
      );
    case 'sneakers':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <path d="M32 126C32 108 54 96 74 74L104 90C124 98 156 102 168 120V138H32V126Z" fill="#1E6BFF" />
          <rect x="30" y="136" width="142" height="16" rx="8" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M84 82L102 92" stroke="white" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'backpack':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <path d="M82 36C82 26 118 26 118 36" stroke="#0A1A3A" strokeWidth="8" fill="none" />
          <rect x="52" y="44" width="96" height="122" rx="22" fill="#334155" />
          <rect x="64" y="98" width="72" height="52" rx="12" fill="#1E293B" />
          <rect x="76" y="108" width="48" height="4" rx="2" fill="#00C6FF" />
        </svg>
      );
    case 'kurta':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <path d="M74 36H126L156 64L140 124L126 118V166H74V118L60 124L44 64L74 36Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
          <path d="M100 36V88" stroke="#0A1A3A" strokeWidth="4" strokeLinecap="round" />
          <circle cx="100" cy="54" r="2.5" fill="#0A1A3A" />
          <circle cx="100" cy="68" r="2.5" fill="#0A1A3A" />
        </svg>
      );
    case 'sunglasses':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="28" y="76" width="60" height="44" rx="14" fill="#0A1A3A" />
          <rect x="112" y="76" width="60" height="44" rx="14" fill="#0A1A3A" />
          <path d="M88 88H112" stroke="#0A1A3A" strokeWidth="6" />
          <path d="M38 88L54 110" stroke="#00C6FF" strokeWidth="4" strokeOpacity="0.6" strokeLinecap="round" />
          <path d="M122 88L138 110" stroke="#00C6FF" strokeWidth="4" strokeOpacity="0.6" strokeLinecap="round" />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <path d="M64 166H136" stroke="#0A1A3A" strokeWidth="10" strokeLinecap="round" />
          <path d="M100 166L76 96L116 58" stroke="#D97706" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M102 44L148 74L124 94L88 64Z" fill="#0A1A3A" />
          <ellipse cx="136" cy="84" rx="16" ry="7" transform="rotate(35 136 84)" fill="#FDE68A" />
        </svg>
      );
    case 'french-press':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="66" y="60" width="68" height="100" rx="10" fill="#E0F2FE" stroke="#0A1A3A" strokeWidth="4" />
          <rect x="66" y="104" width="68" height="56" rx="8" fill="#78350F" fillOpacity="0.85" />
          <path d="M100 32V112" stroke="#64748B" strokeWidth="5" />
          <circle cx="100" cy="30" r="8" fill="#0A1A3A" />
          <path d="M134 78H152C158 78 158 134 152 134H134" stroke="#0A1A3A" strokeWidth="6" fill="none" />
        </svg>
      );
    case 'bedding':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="34" y="64" width="132" height="86" rx="12" fill="#E0F2FE" stroke="#93C5FD" strokeWidth="3" />
          <rect x="46" y="74" width="48" height="28" rx="8" fill="white" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="106" y="74" width="48" height="28" rx="8" fill="white" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="34" y="112" width="132" height="38" rx="10" fill="#1E6BFF" fillOpacity="0.2" />
        </svg>
      );
    case 'flask':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="82" y="28" width="36" height="18" rx="5" fill="#334155" />
          <rect x="70" y="46" width="60" height="124" rx="16" fill="#1E6BFF" />
          <rect x="78" y="60" width="10" height="96" rx="5" fill="white" fillOpacity="0.25" />
        </svg>
      );
    case 'organizer':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="36" y="68" width="128" height="80" rx="10" fill="#D97706" fillOpacity="0.75" stroke="#92400E" strokeWidth="3" />
          <line x1="100" y1="68" x2="100" y2="148" stroke="#92400E" strokeWidth="3" />
          <line x1="36" y1="108" x2="164" y2="108" stroke="#92400E" strokeWidth="3" />
        </svg>
      );
    case 'serum':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="92" y="28" width="16" height="28" rx="8" fill="#0A1A3A" />
          <rect x="84" y="52" width="32" height="14" rx="4" fill="#334155" />
          <rect x="68" y="66" width="64" height="98" rx="14" fill="#F59E0B" fillOpacity="0.88" />
          <rect x="78" y="92" width="44" height="48" rx="6" fill="white" fillOpacity="0.9" />
          <circle cx="100" cy="116" r="10" fill="#FF8A00" fillOpacity="0.35" />
        </svg>
      );
    case 'lipstick':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="52" y="92" width="26" height="72" rx="4" fill="#0A1A3A" />
          <path d="M56 92V58L74 44V92H56Z" fill="#E11D48" />
          <rect x="88" y="92" width="26" height="72" rx="4" fill="#0A1A3A" />
          <path d="M92 92V58L110 44V92H92Z" fill="#FB7185" />
          <rect x="124" y="92" width="26" height="72" rx="4" fill="#0A1A3A" />
          <path d="M128 92V58L146 44V92H128Z" fill="#BE123C" />
        </svg>
      );
    case 'sunscreen':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <path d="M64 40H136L128 144H72L64 40Z" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3" />
          <rect x="82" y="144" width="36" height="22" rx="4" fill="#F59E0B" />
          <circle cx="100" cy="88" r="18" fill="#FF8A00" fillOpacity="0.7" />
        </svg>
      );
    case 'hair-oil':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="86" y="34" width="28" height="26" rx="4" fill="#0A1A3A" />
          <path d="M68 72C68 58 132 58 132 72V156C132 164 124 168 100 168C76 168 68 164 68 156V72Z" fill="#FBBF24" />
          <rect x="78" y="96" width="44" height="44" rx="6" fill="white" fillOpacity="0.88" />
        </svg>
      );
    case 'coffee-beans':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="56" y="34" width="88" height="132" rx="14" fill="#451A03" />
          <rect x="66" y="64" width="68" height="62" rx="8" fill="#FEF3C7" />
          <ellipse cx="100" cy="95" rx="14" ry="18" fill="#78350F" />
          <path d="M100 78C96 90 104 100 100 112" stroke="#FEF3C7" strokeWidth="2.5" fill="none" />
        </svg>
      );
    case 'honey':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="72" y="34" width="56" height="18" rx="6" fill="#0A1A3A" />
          <rect x="58" y="52" width="84" height="114" rx="20" fill="#F59E0B" />
          <rect x="68" y="84" width="64" height="48" rx="8" fill="white" fillOpacity="0.92" />
          <circle cx="100" cy="108" r="12" fill="#D97706" fillOpacity="0.4" />
        </svg>
      );
    case 'salt':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="74" y="32" width="52" height="24" rx="8" fill="#CBD5E1" />
          <rect x="66" y="56" width="68" height="110" rx="16" fill="#FECDD3" stroke="#FB7185" strokeWidth="2" />
          <rect x="76" y="86" width="48" height="48" rx="6" fill="white" fillOpacity="0.9" />
        </svg>
      );
    case 'granola':
      return (
        <svg viewBox="0 0 200 200" className="w-full h-full" aria-hidden="true">
          <rect x="54" y="34" width="92" height="132" rx="16" fill="#065F46" />
          <rect x="66" y="64" width="68" height="72" rx="10" fill="#FEF3C7" />
          <circle cx="88" cy="96" r="10" fill="#D97706" />
          <circle cx="112" cy="106" r="8" fill="#92400E" />
          <circle cx="102" cy="86" r="7" fill="#F59E0B" />
        </svg>
      );
    default:
      return null;
  }
}

export function CategoryFallbackIcon({ category }: { category?: string }) {
  const cls = 'w-12 h-12 text-[#1E6BFF]';
  switch (category) {
    case 'Mobiles':
      return <Smartphone className={cls} />;
    case 'Electronics':
      return <Headphones className={cls} />;
    case 'Fashion':
      return <Shirt className={cls} />;
    case 'Home & Living':
      return <Lamp className={cls} />;
    case 'Beauty':
      return <Sparkles className={cls} />;
    case 'Groceries':
      return <ShoppingBasket className={cls} />;
    default:
      return <Package className={cls} />;
  }
}

export function ProductImage({
  src,
  alt,
  category,
  className = '',
  priority = false,
  lazy = false,
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const failed = Boolean(src && failedSrc === src);
  const isLoaded = Boolean(src && loadedSrc === src);

  const stopEvent = (e: React.SyntheticEvent) => {
    e.preventDefault();
  };

  if (src && src.startsWith('svg:')) {
    const svgContent = renderSvgToken(src);
    if (svgContent) {
      return (
        <div
          onContextMenu={stopEvent}
          onDragStart={stopEvent}
          className={`relative w-full h-full flex items-center justify-center p-4 bg-white select-none bloop-img-protected ${className}`}
          aria-label={alt}
        >
          <div className="w-full h-full pointer-events-none select-none">{svgContent}</div>
          <div aria-hidden="true" onContextMenu={stopEvent} onDragStart={stopEvent} className="absolute inset-0 z-[1] select-none" />
        </div>
      );
    }
  }

  if (src && !failed) {
    return (
      <div
        onContextMenu={stopEvent}
        onDragStart={stopEvent}
        className="relative w-full h-full flex items-center justify-center overflow-hidden bg-white select-none bloop-img-protected"
      >
        <img
          key={src}
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={lazy && !priority ? 'lazy' : 'eager'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding={priority ? 'sync' : 'async'}
          draggable={false}
          onContextMenu={stopEvent}
          onDragStart={stopEvent}
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          className={`w-full h-full object-contain pointer-events-none select-none transition-opacity duration-200 ${
            priority || isLoaded ? 'opacity-100' : 'opacity-90'
          } ${className}`}
        />
        <div
          aria-hidden="true"
          onContextMenu={stopEvent}
          onDragStart={stopEvent}
          className="absolute inset-0 z-[1] select-none"
        />
      </div>
    );
  }

  return (
    <div
      onContextMenu={stopEvent}
      onDragStart={stopEvent}
      className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-[#F5F7FA] p-4 select-none bloop-img-protected ${className}`}
    >
      <CategoryFallbackIcon category={category} />
      <span className="text-xs font-medium text-slate-500 text-center line-clamp-2">{alt}</span>
    </div>
  );
}

export { Watch, BatteryCharging, Keyboard, Mouse, Coffee };
