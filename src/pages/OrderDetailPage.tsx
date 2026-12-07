import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ChevronLeft, Star, XCircle } from 'lucide-react';
import { apiFetch } from '../api/client';
import { ProductImage } from '../components/common/ProductImage';
import { useToast } from '../context/ToastContext';
import type { Order, OrderStatus } from '../types';
import { formatCurrency, formatDateTime, ORDER_STATUS_COLORS } from '../utils/format';

const STEPS: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered'];

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await apiFetch<{ order: Order; reviewedProductIds: string[] }>(`/orders/${id}`);
      setOrder(res.order);
      setReviewedIds(res.reviewedProductIds || []);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCancel = async () => {
    if (!order) return;
    setCancelling(true);
    try {
      const res = await apiFetch<{ order: Order }>(`/orders/${order.id}/cancel`, { method: 'PUT' });
      setOrder(res.order);
      showToast('Order cancelled and stock restored', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to cancel order', 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <p className="text-sm text-slate-500">Loading order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 text-center space-y-3">
        <h1 className="font-display font-bold text-2xl text-[#0A1A3A]">Order not found</h1>
        <Link to="/profile/orders" className="text-sm font-semibold text-[#1E6BFF] hover:underline">
          Back to Order History
        </Link>
      </div>
    );
  }

  const currentStepIdx = STEPS.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
      <Link
        to="/profile/orders"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E6BFF] hover:underline"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to Orders
      </Link>

      <div className="bg-white rounded-2xl border border-[#E5E9F0] p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E5E9F0]">
          <div>
            <h1 className="font-display font-bold text-xl sm:text-2xl text-[#0A1A3A] font-mono">
              {order.orderNumber}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">Placed on {formatDateTime(order.createdAt)}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${ORDER_STATUS_COLORS[order.status]}`}>
              {order.status}
            </span>
            {order.status === 'Pending' && (
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancel}
                className="h-9 px-4 rounded-xl border border-red-200 bg-red-50 text-red-600 text-xs font-semibold hover:bg-red-100 cursor-pointer"
              >
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}
          </div>
        </div>

        {/* Tracking Stepper */}
        {order.status === 'Cancelled' ? (
          <div className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-center gap-3 text-red-700">
            <XCircle className="w-6 h-6 shrink-0" />
            <div>
              <p className="font-semibold text-sm">This order was cancelled</p>
              {order.cancelledAt && (
                <p className="text-xs text-red-600">Cancelled on {formatDateTime(order.cancelledAt)}</p>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STEPS.map((stepName, idx) => {
              const reached = currentStepIdx >= idx;
              const entry = order.statusHistory.find((h) => h.status === stepName);
              return (
                <div
                  key={stepName}
                  className={`rounded-2xl border p-3.5 ${
                    reached ? 'border-[#1E6BFF] bg-[#EBF3FF]/60' : 'border-[#E5E9F0] bg-[#F5F7FA]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        reached ? 'bg-[#1E6BFF] text-white' : 'bg-white border border-[#E5E9F0] text-slate-400'
                      }`}
                    >
                      {reached ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                    </span>
                    <span className={`text-sm font-semibold ${reached ? 'text-[#0A1A3A]' : 'text-slate-400'}`}>
                      {stepName}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    {entry ? formatDateTime(entry.at) : 'Pending'}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* Line Items */}
        <div className="space-y-3">
          <h2 className="font-display font-semibold text-base text-[#0A1A3A]">Items</h2>
          {order.items.map((item, idx) => (
            <div
              key={`${item.product}-${idx}`}
              className="flex flex-wrap items-center justify-between gap-4 p-3 rounded-xl border border-[#E5E9F0]"
            >
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-lg border border-[#E5E9F0] bg-white p-1 shrink-0">
                  <ProductImage src={item.image} alt={item.name} />
                </div>
                <div>
                  <p className="font-semibold text-sm text-[#0A1A3A]">{item.name}</p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {formatCurrency(item.price)} × {item.quantity}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {order.status === 'Delivered' && !reviewedIds.includes(item.product) && (
                  <Link
                    to={`/product/${item.product}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E6BFF] hover:underline"
                  >
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    Write a review
                  </Link>
                )}
                <span className="font-display font-bold text-sm text-[#0A1A3A] tabular-nums">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Shipping + Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#E5E9F0]">
          <div className="space-y-2 text-sm">
            <h3 className="font-display font-semibold text-[#0A1A3A]">Delivery &amp; Payment</h3>
            <p className="font-medium text-[#0A1A3A]">{order.shippingAddress.fullName}</p>
            <p className="text-slate-600">{order.shippingAddress.phone}</p>
            <p className="text-slate-600">
              {order.shippingAddress.line1}, {order.shippingAddress.city}, {order.shippingAddress.province}{' '}
              {order.shippingAddress.postalCode}
            </p>
            <p className="text-xs font-semibold text-slate-500 pt-1">
              Payment: {order.paymentMethod === 'COD' ? 'Cash on Delivery' : `${order.paymentResult.cardBrand || 'Card'} •••• ${order.paymentResult.last4 || ''}`}
              {' · '}
              <span className={order.isPaid ? 'text-emerald-700' : 'text-amber-700'}>
                {order.isPaid ? 'Paid' : 'Unpaid'}
              </span>
            </p>
          </div>

          <div className="rounded-2xl bg-[#F5F7FA] border border-[#E5E9F0] p-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatCurrency(order.itemsPrice)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span className="tabular-nums">{order.shippingPrice === 0 ? 'Free' : formatCurrency(order.shippingPrice)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax (5%)</span>
              <span className="tabular-nums">{formatCurrency(order.taxPrice)}</span>
            </div>
            <div className="pt-2 border-t border-[#E5E9F0] flex justify-between font-display font-bold text-base text-[#0A1A3A]">
              <span>Total</span>
              <span className="text-[#1E6BFF] tabular-nums">{formatCurrency(order.totalPrice)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
