import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Grid2X2, Heart, Home, ShoppingCart, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { BLOOP_EASE } from '../common/MotionPrimitives';

export function MobileTabBar() {
  const location = useLocation();
  const { itemCount } = useCart();
  const { user } = useAuth();

  const tabs = [
    { label: 'Home', to: '/', icon: Home, active: location.pathname === '/' },
    { label: 'Categories', to: '/shop', icon: Grid2X2, active: location.pathname === '/shop' },
    { label: 'Cart', to: '/cart', icon: ShoppingCart, badge: itemCount, active: location.pathname === '/cart' },
    { label: 'Wishlist', to: '/wishlist', icon: Heart, active: location.pathname === '/wishlist' },
    {
      label: 'Account',
      to: user ? '/profile' : '/login',
      icon: User,
      active: location.pathname.startsWith('/profile') || location.pathname === '/login',
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[58px] bg-white/95 backdrop-blur-md border-t border-[#E5E9F0] grid grid-cols-5 items-center px-1"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <Link
            key={tab.label}
            to={tab.to}
            className={`relative flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-medium transition-colors active:scale-95 ${
              tab.active ? 'text-[#1E6BFF] font-semibold' : 'text-slate-500'
            }`}
          >
            {tab.active && (
              <motion.span
                layoutId="mobileTabActiveBar"
                transition={{ duration: 0.22, ease: BLOOP_EASE }}
                className="absolute -top-px left-3 right-3 h-[2.5px] rounded-full bg-[#1E6BFF]"
              />
            )}
            <div className="relative">
              <Icon className="w-5 h-5" />
              {tab.badge !== undefined && tab.badge > 0 && (
                <span
                  key={tab.badge}
                  className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#1E6BFF] text-white text-[9px] font-bold flex items-center justify-center tabular-nums bloop-badge-pop"
                >
                  {tab.badge}
                </span>
              )}
            </div>
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
