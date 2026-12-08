import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import { apiFetch } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { BloopLogo } from '../common/BloopLogo';
import { PageTransition } from '../common/MotionPrimitives';

export function AdminLayout({ children, title }: { children: React.ReactNode; title: string }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [lowStockCount, setLowStockCount] = useState(0);
  const [mobileDrawer, setMobileDrawer] = useState(false);

  useEffect(() => {
    apiFetch<{ lowStockCount: number }>('/admin/stats')
      .then((res) => setLowStockCount(res.lowStockCount || 0))
      .catch(() => setLowStockCount(0));
  }, [location.pathname]);

  useEffect(() => {
    setMobileDrawer(false);
  }, [location.pathname]);

  const navItems = [
    { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, exact: true },
    { label: 'Products', to: '/admin/products', icon: ShoppingBag, badge: lowStockCount },
    { label: 'Orders', to: '/admin/orders', icon: Package },
    { label: 'Users', to: '/admin/users', icon: Users },
  ];

  const isActive = (to: string, exact?: boolean) =>
    exact ? location.pathname === to : location.pathname.startsWith(to);

  const sidebarContent = (compact = false) => (
    <div className="flex flex-col h-full bg-[#0A1A3A] text-white">
      <div className={`h-16 flex items-center border-b border-white/10 ${compact ? 'justify-center px-2' : 'px-5'}`}>
        <Link to="/admin" aria-label="Bloop Admin">
          {compact ? (
            <BloopLogo variant="icon" size="sm" />
          ) : (
            <BloopLogo variant="white" size="sm" showTagline={false} />
          )}
        </Link>
      </div>

      <nav className="flex-1 py-4 px-2.5 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.to, item.exact);
          return (
            <Link
              key={item.to}
              to={item.to}
              title={item.label}
              className={`flex items-center ${compact ? 'justify-center px-2' : 'justify-between px-3.5'} h-11 rounded-xl text-sm font-medium transition-colors ${
                active ? 'bg-[#1E6BFF] text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                {!compact && <span>{item.label}</span>}
              </span>
              {!compact && item.badge !== undefined && item.badge > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-2.5 border-t border-white/10 space-y-1">
        <Link
          to="/"
          title="Back to Store"
          className={`flex items-center ${compact ? 'justify-center px-2' : 'gap-3 px-3.5'} h-10 rounded-xl text-sm text-slate-300 hover:bg-white/10 hover:text-white`}
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          {!compact && <span>Back to Store</span>}
        </Link>
        <button
          type="button"
          title="Logout"
          onClick={async () => {
            navigate('/', { replace: true });
            await logout();
          }}
          className={`w-full flex items-center ${compact ? 'justify-center px-2' : 'gap-3 px-3.5'} h-10 rounded-xl text-sm text-red-300 hover:bg-red-500/15 cursor-pointer`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!compact && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {sidebarContent(false)}
      </aside>

      {/* Tablet Icon Rail */}
      <aside className="hidden sm:block lg:hidden w-18 shrink-0 sticky top-0 h-screen">
        {sidebarContent(true)}
      </aside>

      {/* Mobile Drawer */}
      {mobileDrawer && (
        <div className="fixed inset-0 z-50 sm:hidden flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px] bloop-backdrop-in" onClick={() => setMobileDrawer(false)} />
          <div className="relative w-64 h-full z-10 bloop-drawer-left">
            <button
              type="button"
              onClick={() => setMobileDrawer(false)}
              aria-label="Close sidebar"
              className="absolute top-3 right-3 text-white/70 hover:text-white z-20 p-1"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent(false)}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-[#E5E9F0] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawer(true)}
              aria-label="Open admin menu"
              className="sm:hidden p-2 rounded-lg text-[#0A1A3A] hover:bg-[#F5F7FA]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display font-bold text-lg sm:text-xl text-[#0A1A3A] truncate">{title}</h1>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <span className="hidden sm:inline text-slate-500">Signed in as</span>
            <span className="font-semibold text-[#0A1A3A]">{user?.name}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1400px] w-full mx-auto">
          <PageTransition routeKey={location.pathname}>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}
