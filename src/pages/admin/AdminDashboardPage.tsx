import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertTriangle, DollarSign, Package, ShoppingBag, Users } from 'lucide-react';
import { apiFetch } from '../../api/client';
import { BLOOP_EASE } from '../../components/common/MotionPrimitives';
import { ProductImage } from '../../components/common/ProductImage';
import { AdminLayout } from '../../components/layout/AdminLayout';
import type { AdminStats, Product } from '../../types';
import { formatCurrency, formatDate, ORDER_STATUS_COLORS } from '../../utils/format';

export function AdminDashboardPage() {
  const [range, setRange] = useState<'all' | '7' | '30'>('all');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [lowStock, setLowStock] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiFetch<AdminStats>(`/admin/stats?range=${range}`),
      apiFetch<{ products: Product[] }>('/admin/low-stock'),
    ])
      .then(([s, ls]) => {
        setStats(s);
        setLowStock(ls.products);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [range]);

  const maxSale = Math.max(1, ...(stats?.salesLast7Days.map((d) => d.sales) || [1]));

  return (
    <AdminLayout title="Dashboard Overview">
      <div className="space-y-6">
        {/* Date Filter */}
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-slate-600">Store performance and inventory health at a glance.</p>
          <div className="inline-flex p-1 rounded-xl bg-white border border-[#E5E9F0]">
            {[
              { id: '7', label: '7 Days' },
              { id: '30', label: '30 Days' },
              { id: 'all', label: 'All Time' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id as 'all' | '7' | '30')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  range === opt.id ? 'bg-[#1E6BFF] text-white' : 'text-slate-600 hover:text-[#0A1A3A]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Row 1: 4 Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            {
              label: 'Total Sales',
              value: stats ? formatCurrency(stats.totalSales) : '—',
              icon: DollarSign,
              tint: 'bg-blue-50 text-[#1E6BFF]',
            },
            {
              label: 'Total Orders',
              value: stats ? String(stats.totalOrders) : '—',
              icon: Package,
              tint: 'bg-indigo-50 text-indigo-600',
            },
            {
              label: 'Total Users',
              value: stats ? String(stats.totalUsers) : '—',
              icon: Users,
              tint: 'bg-emerald-50 text-emerald-600',
            },
            {
              label: 'Active Products',
              value: stats ? String(stats.totalProducts) : '—',
              icon: ShoppingBag,
              tint: 'bg-amber-50 text-amber-600',
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                style={{ '--stagger-index': idx } as React.CSSProperties}
                className="bg-white rounded-2xl border border-[#E5E9F0] bloop-card-shadow bloop-stagger-card hover:-translate-y-0.5 p-5 flex items-center gap-4"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${card.tint}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">{card.label}</p>
                  <p className="font-display font-bold text-2xl text-[#0A1A3A] tabular-nums mt-0.5">
                    {loading ? '...' : card.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Row 2: Sales Chart + Low Stock Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E9F0] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base text-[#0A1A3A]">Sales Last 7 Days</h2>
              <span className="text-xs text-slate-500">Daily revenue (PKR)</span>
            </div>

            <div className="h-52 flex items-end gap-3 pt-4 border-b border-[#E5E9F0]">
              {(stats?.salesLast7Days || []).map((day, idx) => {
                const heightPct = Math.max(6, Math.round((day.sales / maxSale) * 100));
                return (
                  <div key={day.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <div className="text-[11px] font-mono text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity tabular-nums">
                      {formatCurrency(day.sales)}
                    </div>
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.42, delay: idx * 0.04, ease: BLOOP_EASE }}
                      title={`${day.date}: ${formatCurrency(day.sales)} (${day.orders} orders)`}
                      className="w-full max-w-[42px] rounded-t-lg bloop-gradient origin-bottom group-hover:opacity-90 transition-opacity"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-xs font-medium text-slate-500 pb-2">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E5E9F0] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <h2 className="font-display font-semibold text-base text-[#0A1A3A]">Low Stock Alerts</h2>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-600 text-xs font-bold tabular-nums">
                {lowStock.length}
              </span>
            </div>

            {lowStock.length === 0 ? (
              <p className="text-sm text-emerald-700 bg-emerald-50 rounded-xl p-3">
                All products are well-stocked above threshold.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-56 overflow-y-auto">
                {lowStock.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#F5F7FA] border border-[#E5E9F0]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0A1A3A] truncate">{p.name}</p>
                      <p className="text-xs font-semibold text-red-600 tabular-nums">
                        {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                      </p>
                    </div>
                    <Link
                      to={`/admin/products/${p.id}/edit`}
                      className="h-8 px-3 rounded-lg bg-white border border-[#1E6BFF] text-[#1E6BFF] text-xs font-semibold inline-flex items-center hover:bg-blue-50 shrink-0"
                    >
                      Restock
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Row 3: Recent Orders + Top Selling Products */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E9F0] p-5 space-y-4 overflow-x-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base text-[#0A1A3A]">Recent Orders</h2>
              <Link to="/admin/orders" className="text-xs font-semibold text-[#1E6BFF] hover:underline">
                View All
              </Link>
            </div>
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E5E9F0] text-xs text-slate-500">
                  <th className="pb-2.5 font-semibold">Order</th>
                  <th className="pb-2.5 font-semibold">Customer</th>
                  <th className="pb-2.5 font-semibold">Status</th>
                  <th className="pb-2.5 font-semibold text-right">Total</th>
                  <th className="pb-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9F0]">
                {(stats?.recentOrders || []).map((ord) => (
                  <tr key={ord.id} className="h-11">
                    <td className="py-2 font-mono text-xs font-semibold text-[#0A1A3A]">{ord.orderNumber}</td>
                    <td className="py-2 text-slate-700">{ord.customerName}</td>
                    <td className="py-2">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${ORDER_STATUS_COLORS[ord.status]}`}>
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-2 text-right font-semibold tabular-nums">{formatCurrency(ord.totalPrice)}</td>
                    <td className="py-2 text-right">
                      <Link to={`/admin/orders/${ord.id}`} className="text-xs font-semibold text-[#1E6BFF] hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E5E9F0] p-5 space-y-4">
            <h2 className="font-display font-semibold text-base text-[#0A1A3A]">Top Selling Products</h2>
            <div className="space-y-3">
              {(stats?.topProducts || []).map((prod) => (
                <div key={prod.id} className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl border border-[#E5E9F0] bg-white p-1 shrink-0">
                    <ProductImage src={prod.images[0]} alt={prod.name} category={prod.category} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#0A1A3A] truncate">{prod.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {prod.soldCount} sold · {formatDate(prod.createdAt)}
                    </p>
                  </div>
                  <span className="font-display font-bold text-sm text-[#0A1A3A] tabular-nums">
                    {formatCurrency(prod.price)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
