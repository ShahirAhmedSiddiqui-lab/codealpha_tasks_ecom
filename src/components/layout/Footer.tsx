import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { BloopLogo } from '../common/BloopLogo';

const FOOTER_COLUMNS = [
  {
    title: 'Shop',
    links: [
      { label: 'Mobiles', to: '/shop?category=Mobiles' },
      { label: 'Fashion', to: '/shop?category=Fashion' },
      { label: 'Electronics', to: '/shop?category=Electronics' },
      { label: 'Home & Living', to: '/shop?category=Home+%26+Living' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Track Order', to: '/profile/orders' },
      { label: 'Returns & Refunds', to: '/shop?onSale=true' },
      { label: 'Shipping Policy', to: '/cart' },
      { label: 'Account Settings', to: '/profile' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'All Products', to: '/shop' },
      { label: 'Trending Deals', to: '/shop?sort=trending' },
      { label: 'My Account', to: '/profile' },
      { label: 'Wishlist', to: '/wishlist' },
    ],
  },
];

export function Footer() {
  const [openCol, setOpenCol] = useState<string | null>(null);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0A1A3A] text-white mt-14">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div>
            <BloopLogo variant="white" size="md" showTagline />
            <p className="text-xs text-slate-300 mt-4 leading-relaxed max-w-xs">
              Your everyday online store across Pakistan — clear prices in PKR, Cash on Delivery, and easy order tracking.
            </p>
          </div>

          {/* Link Columns (Accordion on mobile, columns on md+) */}
          {FOOTER_COLUMNS.map((col) => {
            const isOpen = openCol === col.title;
            return (
              <div key={col.title} className="border-b border-white/10 md:border-none pb-3 md:pb-0">
                <button
                  type="button"
                  onClick={() => setOpenCol(isOpen ? null : col.title)}
                  className="md:hidden w-full flex items-center justify-between py-1 text-left font-display font-semibold text-sm text-white"
                >
                  <span>{col.title}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                <h4 className="hidden md:block font-display font-semibold text-sm text-white mb-3">
                  {col.title}
                </h4>
                <ul className={`${isOpen ? 'block' : 'hidden'} md:block space-y-2 mt-2 md:mt-0`}>
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-sm text-slate-300 hover:text-white transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Legal & Supported Payment Methods Bar */}
      <div className="bg-[#061128] border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span>© {year} Bloop. All rights reserved.</span>
            <span aria-hidden="true" className="text-slate-500">|</span>
            <Link to="/shop" className="hover:text-white">Terms</Link>
            <span aria-hidden="true" className="text-slate-500">|</span>
            <Link to="/shop" className="hover:text-white">Privacy</Link>
            <span aria-hidden="true" className="text-slate-500">|</span>
            <Link to="/profile/orders" className="hover:text-white">Policies</Link>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded bg-white text-[#0A1A3A] font-semibold text-[11px]">
              Cash on Delivery
            </span>
            <span className="px-2.5 py-1 rounded bg-white text-[#1E6BFF] font-bold text-[11px] tracking-wide">
              VISA
            </span>
            <span className="px-2.5 py-1 rounded bg-white text-[#0A1A3A] font-semibold text-[11px] inline-flex items-center gap-1">
              <span className="inline-flex -space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#EB001B]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#F79E1B]/90" />
              </span>
              Card
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
