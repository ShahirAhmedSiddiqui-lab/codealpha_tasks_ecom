import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  User as UserIcon,
  X,
} from 'lucide-react';
import { apiFetch } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import type { Product } from '../../types';
import { CATEGORIES, formatCurrency } from '../../utils/format';
import { BloopLogo } from '../common/BloopLogo';
import { ProductImage } from '../common/ProductImage';

export function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { productIds: wishlistIds } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showMegaMenu, setShowMegaMenu] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const megaRef = useRef<HTMLDivElement>(null);

  // Sync search bar when on /shop?q=
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const qParam = params.get('q') || '';
    if (location.pathname === '/shop') {
      setQuery(qParam);
    }
  }, [location.pathname, location.search]);

  // Debounced live suggestions (300ms)
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await apiFetch<Product[]>(`/products/suggestions?q=${encodeURIComponent(trimmed)}`);
        setSuggestions(res);
      } catch {
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Close popovers on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setShowAccountMenu(false);
      }
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setShowMegaMenu(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  // Close drawers on route change
  useEffect(() => {
    setShowSuggestions(false);
    setShowMegaMenu(false);
    setShowAccountMenu(false);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    const trimmed = query.trim();
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  const currentParams = new URLSearchParams(location.search);
  const activeCat = currentParams.get('category') || '';
  const isDeals = currentParams.get('onSale') === 'true';
  const isNew = currentParams.get('sort') === 'newest' && location.pathname === '/shop' && !activeCat && !isDeals;

  const stripLinks = [
    { label: 'Home', to: '/', active: location.pathname === '/' },
    { label: 'Deals', to: '/shop?onSale=true', active: isDeals },
    { label: 'New Arrivals', to: '/shop?sort=newest', active: isNew },
    ...CATEGORIES.map((cat) => ({
      label: cat,
      to: `/shop?category=${encodeURIComponent(cat)}`,
      active: location.pathname === '/shop' && activeCat === cat,
    })),
    { label: 'Offers', to: '/shop?sort=discount', active: currentParams.get('sort') === 'discount' },
  ];

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-[#E5E9F0] sticky top-0 z-40 transition-shadow duration-200">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        {/* Desktop Row 1 */}
        <div className="hidden md:flex items-center justify-between gap-6 h-20">
          <Link to="/" aria-label="Bloop Home" className="shrink-0 transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]">
            <BloopLogo size="md" showTagline />
          </Link>

          {/* Search bar with live suggestions */}
          <div ref={searchRef} className="relative flex-1 max-w-xl">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Search for products, brands and more..."
                aria-label="Search products"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F5F7FA] border border-[#E5E9F0] text-sm text-[#0A1A3A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1E6BFF] focus:ring-2 focus:ring-[#1E6BFF]/20 transition-all"
              />
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-[#E5E9F0] shadow-xl overflow-hidden z-50 bloop-dropdown-in">
                <div className="px-4 py-2 text-xs font-semibold text-slate-400 border-b border-[#E5E9F0]">
                  Top Matches
                </div>
                {suggestions.map((item) => (
                  <Link
                    key={item.id}
                    to={`/product/${item.slug}`}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F5F7FA] transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg border border-[#E5E9F0] bg-white overflow-hidden shrink-0">
                      <ProductImage src={item.images[0]} alt={item.name} category={item.category} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#0A1A3A] truncate">{item.name}</p>
                      <p className="text-xs text-slate-500">{item.category}</p>
                    </div>
                    <span className="font-display font-semibold text-sm text-[#1E6BFF] tabular-nums shrink-0">
                      {formatCurrency(item.price)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-5 shrink-0">
            <div ref={accountRef} className="relative">
              {user ? (
                <button
                  type="button"
                  onClick={() => setShowAccountMenu((v) => !v)}
                  className="flex flex-col items-center gap-0.5 text-[#0A1A3A] hover:text-[#1E6BFF] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <UserIcon className="w-5 h-5" />
                  <span className="text-xs font-medium flex items-center gap-0.5">
                    {user.name.split(' ')[0]}
                    <ChevronDown className="w-3 h-3" />
                  </span>
                </button>
              ) : (
                <Link
                  to="/login"
                  className="flex flex-col items-center gap-0.5 text-[#0A1A3A] hover:text-[#1E6BFF] transition-colors whitespace-nowrap"
                >
                  <UserIcon className="w-5 h-5" />
                  <span className="text-xs font-medium">Account</span>
                </Link>
              )}

              {user && showAccountMenu && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl border border-[#E5E9F0] shadow-xl py-1.5 z-50 bloop-dropdown-in">
                  <div className="px-4 py-2 border-b border-[#E5E9F0]">
                    <p className="text-sm font-semibold text-[#0A1A3A] truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#0A1A3A] hover:bg-[#F5F7FA]"
                  >
                    <UserIcon className="w-4 h-4 text-slate-500" />
                    My Profile
                  </Link>
                  <Link
                    to="/profile/orders"
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#0A1A3A] hover:bg-[#F5F7FA]"
                  >
                    <Package className="w-4 h-4 text-slate-500" />
                    My Orders
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-[#1E6BFF] hover:bg-blue-50"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      navigate('/', { replace: true });
                      await logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>

            <Link
              to="/wishlist"
              className="group relative flex flex-col items-center gap-0.5 text-[#0A1A3A] hover:text-[#1E6BFF] transition-colors whitespace-nowrap"
            >
              <div className="relative">
                <Heart className="w-5 h-5 transition-transform duration-150 group-hover:scale-110" />
                {wishlistIds.length > 0 && (
                  <span
                    key={wishlistIds.length}
                    className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#0A1A3A] text-white text-[10px] font-bold flex items-center justify-center tabular-nums bloop-badge-pop"
                  >
                    {wishlistIds.length}
                  </span>
                )}
              </div>
              <span className="text-xs font-medium">Wishlist</span>
            </Link>

            <Link
              to="/cart"
              className="group relative flex flex-col items-center gap-0.5 text-[#0A1A3A] hover:text-[#1E6BFF] transition-colors whitespace-nowrap"
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5 transition-transform duration-150 group-hover:scale-110" />
                {itemCount > 0 && (
                  <span
                    key={itemCount}
                    className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1E6BFF] text-white text-[10px] font-bold flex items-center justify-center tabular-nums bloop-badge-pop"
                  >
                    {itemCount}
                  </span>
                )}
              </div>
              <span className="text-xs font-medium">Cart</span>
            </Link>

            <Link
              to={user ? '/profile/orders' : '/login'}
              className="flex flex-col items-center gap-0.5 text-[#0A1A3A] hover:text-[#1E6BFF] transition-colors whitespace-nowrap"
            >
              <Package className="w-5 h-5" />
              <span className="text-xs font-medium">Orders</span>
            </Link>
          </div>
        </div>

        {/* Desktop Row 2: Category Strip */}
        <nav
          aria-label="Primary Categories"
          className="hidden md:flex items-center justify-center gap-5 lg:gap-7 h-11 text-[13px] lg:text-sm font-medium border-t border-[#F0F3F8]"
        >
          <Link
            to="/"
            data-active={location.pathname === '/'}
            className={`bloop-nav-link h-full inline-flex items-center transition-colors whitespace-nowrap shrink-0 ${
              location.pathname === '/'
                ? 'text-[#1E6BFF] font-semibold'
                : 'text-[#0A1A3A] hover:text-[#1E6BFF]'
            }`}
          >
            Home
          </Link>

          {/* Categories Mega Dropdown */}
          <div ref={megaRef} className="relative h-full flex items-center">
            <button
              type="button"
              onClick={() => setShowMegaMenu((v) => !v)}
              className="bloop-nav-link h-full inline-flex items-center gap-1 text-[#0A1A3A] hover:text-[#1E6BFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Categories
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showMegaMenu ? 'rotate-180' : ''}`} />
            </button>

            {showMegaMenu && (
              <div className="absolute left-0 top-full mt-0 w-[440px] bg-white rounded-b-2xl border border-[#E5E9F0] shadow-xl p-5 z-50 bloop-dropdown-in">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-display font-semibold text-sm text-[#0A1A3A]">Browse All Categories</span>
                  <Link to="/shop" className="text-xs font-medium text-[#1E6BFF] hover:underline">
                    View All Products
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat}
                      to={`/shop?category=${encodeURIComponent(cat)}`}
                      className="px-3 py-2.5 rounded-xl bg-[#F5F7FA] hover:bg-blue-50 text-sm font-medium text-[#0A1A3A] hover:text-[#1E6BFF] hover:translate-x-0.5 transition-all duration-150"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {stripLinks.slice(1).map((link) => (
            <Link
              key={link.label}
              to={link.to}
              data-active={link.active}
              className={`bloop-nav-link h-full inline-flex items-center transition-colors whitespace-nowrap shrink-0 ${
                link.active
                  ? 'text-[#1E6BFF] font-semibold'
                  : 'text-[#0A1A3A] hover:text-[#1E6BFF]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Mobile Header */}
        <div className="md:hidden py-2.5">
          <div className="flex items-center justify-between gap-2 h-11">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="w-11 h-11 flex items-center justify-center rounded-xl text-[#0A1A3A] hover:bg-[#F5F7FA]"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link to="/" aria-label="Bloop Home" className="shrink-0">
              <BloopLogo size="sm" showTagline={false} />
            </Link>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setMobileSearchOpen((v) => !v)}
                aria-label="Toggle search"
                className="w-10 h-10 flex items-center justify-center rounded-xl text-[#0A1A3A] hover:bg-[#F5F7FA]"
              >
                <Search className="w-5 h-5" />
              </button>
              <Link
                to="/cart"
                aria-label="Shopping Cart"
                className="relative w-10 h-10 flex items-center justify-center rounded-xl text-[#0A1A3A] hover:bg-[#F5F7FA]"
              >
                <ShoppingCart className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#1E6BFF] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {itemCount}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Mobile Search Bar (shown on Home or when toggled) */}
          {(mobileSearchOpen || location.pathname === '/') && (
            <form onSubmit={handleSearchSubmit} className="mt-2 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for products..."
                aria-label="Search products"
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F5F7FA] border border-[#E5E9F0] text-sm text-[#0A1A3A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#1E6BFF]"
              />
            </form>
          )}

          {/* Mobile Category Horizontal Chip Row */}
          <div className="mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {stripLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  link.active
                    ? 'bg-[#1E6BFF] text-white'
                    : 'bg-[#F5F7FA] text-[#0A1A3A] border border-[#E5E9F0]'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Slide-Out Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-[#0A1A3A]/50 backdrop-blur-[2px] bloop-backdrop-in" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col p-5 overflow-y-auto bloop-drawer-left">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E9F0]">
              <BloopLogo size="sm" showTagline />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-[#F5F7FA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-1 border-b border-[#E5E9F0]">
              <p className="text-xs font-semibold text-slate-400 px-2 pb-1">Categories</p>
              <Link to="/shop" className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#0A1A3A] hover:bg-[#F5F7FA]">
                All Products
              </Link>
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat}
                  to={`/shop?category=${encodeURIComponent(cat)}`}
                  className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#0A1A3A] hover:bg-[#F5F7FA]"
                >
                  {cat}
                </Link>
              ))}
            </div>

            <div className="py-4 space-y-1">
              {user ? (
                <>
                  <Link to="/profile" className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#0A1A3A] hover:bg-[#F5F7FA]">
                    My Profile
                  </Link>
                  <Link to="/profile/orders" className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#0A1A3A] hover:bg-[#F5F7FA]">
                    My Orders
                  </Link>
                  <Link to="/wishlist" className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#0A1A3A] hover:bg-[#F5F7FA]">
                    Wishlist
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#1E6BFF] hover:bg-blue-50">
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      navigate('/', { replace: true });
                      await logout();
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-[#1E6BFF] hover:bg-blue-50">
                    Sign In
                  </Link>
                  <Link to="/register" className="block px-3 py-2.5 rounded-xl text-sm font-medium text-[#0A1A3A] hover:bg-[#F5F7FA]">
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
