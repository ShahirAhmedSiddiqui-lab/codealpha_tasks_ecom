import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { apiFetch } from '../../api/client';
import { ProductImage } from '../../components/common/ProductImage';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { useToast } from '../../context/ToastContext';
import type { Order, OrderStatus } from '../../types';
import { formatCurrency, formatDateTime, ORDER_STATUS_COLORS } from '../../utils/format';

const ALL_ORDER_STATUSES: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [customer, setCustomer] = useState<{ name: string; email: string; phone: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOrder = () => {
    if (!id) return;
    setLoading(true);
    apiFetch<{ order: Order; customer: { name: string; email: string; phone: string } | null }>(`/orders/${id}`)
      .then((res) => {
        setOrder(res.order);
        setCustomer(res.customer);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const updateStatus = async (status: OrderStatus) => {
    if (!order) return;
    try {
      const res = await apiFetch<{ order: Order }>(`/admin/orders/${order.id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      setOrder(res.order);
      showToast(`Order marked as ${status}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update status', 'error');
    }
  };

  return (
    <AdminLayout title="Order Detail">
      <div className="max-w-4xl space-y-5">
        <Link to="/admin/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E6BFF] hover:underline">
          <ChevronLeft className="w-4 h-4" />
          Back to Orders
        </Link>

        {loading || !order ? (
          <div className="bg-white rounded-2xl border border-[#E5E9F0] p-8 text-sm text-slate-500">
            {loading ? 'Loading order...' : 'Order not found'}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E5E9F0] p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E5E9F0]">
              <div>
                <h2 className="font-mono font-bold text-xl text-[#0A1A3A]">{order.orderNumber}</h2>
                <p className="text-xs text-slate-500">Placed {formatDateTime(order.createdAt)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${ORDER_STATUS_COLORS[order.status]}`}>
                  {order.status}
                </span>
                {ALL_ORDER_STATUSES.filter((st) => st !== order.status).map((nextSt) => (
                  <button
                    key={nextSt}
                    type="button"
                    onClick={() => updateStatus(nextSt)}
                    className={`h-9 px-3.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                      nextSt === 'Cancelled'
                        ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                        : nextSt === 'Delivered'
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : nextSt === 'Shipped'
                            ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                            : 'bloop-gradient text-white'
                    }`}
                  >
                    Mark {nextSt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1.5">
                <h3 className="font-display font-semibold text-[#0A1A3A]">Customer &amp; Shipping</h3>
                <p className="font-medium text-[#0A1A3A]">{customer?.name || order.shippingAddress.fullName}</p>
                <p className="text-slate-500">{customer?.email}</p>
                <p className="text-slate-600">{order.shippingAddress.phone}</p>
                <p className="text-slate-600">
                  {order.shippingAddress.line1}, {order.shippingAddress.city}, {order.shippingAddress.province}{' '}
                  {order.shippingAddress.postalCode}
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-display font-semibold text-[#0A1A3A]">Payment &amp; Totals</h3>
                <p>
                  Method: <strong>{order.paymentMethod}</strong> (
                  <span className={order.isPaid ? 'text-emerald-700 font-semibold' : 'text-amber-700 font-semibold'}>
                    {order.isPaid ? 'Paid' : 'Unpaid'}
                  </span>
                  )
                </p>
                <p className="tabular-nums">Subtotal: {formatCurrency(order.itemsPrice)}</p>
                <p className="tabular-nums">Shipping: {order.shippingPrice === 0 ? 'Free' : formatCurrency(order.shippingPrice)}</p>
                <p className="tabular-nums">Tax: {formatCurrency(order.taxPrice)}</p>
                <p className="font-display font-bold text-base text-[#1E6BFF] tabular-nums">
                  Total: {formatCurrency(order.totalPrice)}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="font-display font-semibold text-sm text-[#0A1A3A]">Order Items</h3>
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-[#F5F7FA]">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-lg bg-white border border-[#E5E9F0] p-1">
                      <ProductImage src={item.image} alt={item.name} />
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-[#0A1A3A]">{item.name}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {formatCurrency(item.price)} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-sm tabular-nums">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-[#E5E9F0]">
              <h3 className="font-display font-semibold text-sm text-[#0A1A3A]">Status History</h3>
              <div className="space-y-1.5 text-xs text-slate-600">
                {order.statusHistory.map((h, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="font-semibold text-[#0A1A3A]">{h.status}</span>
                    <span className="tabular-nums">{formatDateTime(h.at)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
