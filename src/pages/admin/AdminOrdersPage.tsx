import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { apiFetch } from '../../api/client';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useToast } from '../../context/ToastContext';
import type { Order, OrderStatus } from '../../types';
import { formatCurrency, formatDate, ORDER_STATUS_COLORS } from '../../utils/format';

const ALL_ORDER_STATUSES: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadOrders = () => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (statusFilter !== 'All') qs.set('status', statusFilter);
    if (search.trim()) qs.set('q', search.trim());

    apiFetch<{ orders: Order[] }>(`/admin/orders?${qs.toString()}`)
      .then((res) => setOrders(res.orders))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [statusFilter]);

  useEffect(() => {
    const timer = setTimeout(loadOrders, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, search]);

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      await apiFetch(`/admin/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus }),
      });
      showToast(`Order updated to ${nextStatus}`);
      loadOrders();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed', 'error');
    }
  };

  return (
    <AdminLayout title="Manage Orders">
      <div className="space-y-5">
        <div className="bg-white rounded-2xl border border-[#E5E9F0] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order # or customer..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] text-sm focus:outline-none focus:bg-white focus:border-[#1E6BFF]"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-[#1E6BFF] text-white'
                    : 'bg-[#F5F7FA] text-slate-600 hover:text-[#0A1A3A]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E9F0] overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-[#E5E9F0] text-xs text-slate-500 bg-[#F5F7FA]">
                <th className="py-3 px-4 font-semibold">Order #</th>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Date</th>
                <th className="py-3 px-4 font-semibold">Payment</th>
                <th className="py-3 px-4 font-semibold text-right">Total</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Update / View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9F0]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No orders match the current filters.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => {
                  const nextOpts = ALL_ORDER_STATUSES.filter((st) => st !== ord.status);
                  return (
                    <tr key={ord.id} className="hover:bg-[#F5F7FA]/60">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0A1A3A]">
                        {ord.orderNumber}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-[#0A1A3A]">{ord.customerName}</p>
                        <p className="text-xs text-slate-500">{ord.customerEmail}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500">{formatDate(ord.createdAt)}</td>
                      <td className="py-3 px-4 text-xs">
                        <span className="font-semibold text-[#0A1A3A]">{ord.paymentMethod}</span>
                        {' · '}
                        <span className={ord.isPaid ? 'text-emerald-700' : 'text-amber-700'}>
                          {ord.isPaid ? 'Paid' : 'Unpaid'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold tabular-nums">
                        {formatCurrency(ord.totalPrice)}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${ORDER_STATUS_COLORS[ord.status]}`}>
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <select
                            aria-label={`Update status for ${ord.orderNumber}`}
                            value=""
                            onChange={(e) => {
                              if (e.target.value) handleStatusChange(ord.id, e.target.value as OrderStatus);
                            }}
                            className="h-8 px-2 rounded-lg border border-[#E5E9F0] bg-white text-xs font-medium cursor-pointer"
                          >
                            <option value="">Set status...</option>
                            {nextOpts.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                          <Link
                            to={`/admin/orders/${ord.id}`}
                            className="h-8 px-3 rounded-lg border border-[#1E6BFF] text-[#1E6BFF] text-xs font-semibold inline-flex items-center hover:bg-blue-50"
                          >
                            View
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
