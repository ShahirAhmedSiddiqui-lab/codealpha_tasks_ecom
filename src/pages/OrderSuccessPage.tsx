import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle2, Package, Truck } from 'lucide-react';
import { apiFetch } from '../api/client';
import { BLOOP_EASE } from '../components/common/MotionPrimitives';
import type { Order } from '../types';
import { formatCurrency } from '../utils/format';

export function OrderSuccessPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!id) return;
    apiFetch<{ order: Order }>(`/orders/${id}`)
      .then((res) => setOrder(res.order))
      .catch(() => setOrder(null));
  }, [id]);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white rounded-2xl border border-[#E5E9F0] bloop-card-shadow bloop-reveal p-6 sm:p-10 text-center space-y-5">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 18 }}
          className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-xs"
        >
          <CheckCircle2 className="w-9 h-9" />
        </motion.div>

        <div className="space-y-2">
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#0A1A3A]">
            Order placed. We&apos;re packing it now!
          </h1>
          {order && (
            <p className="text-sm text-slate-600">
              Order Number:{' '}
              <span className="font-mono font-semibold text-[#1E6BFF]">{order.orderNumber}</span>
            </p>
          )}
        </div>

        {order && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, delay: 0.12, ease: BLOOP_EASE }}
            className="rounded-2xl bg-[#F5F7FA] border border-[#E5E9F0] p-4 text-left space-y-2 text-sm"
          >
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Method</span>
              <span className="font-semibold text-[#0A1A3A]">
                {order.paymentMethod === 'COD'
                  ? 'Cash on Delivery (Unpaid)'
                  : `${order.paymentResult.cardBrand || 'Card'} •••• ${order.paymentResult.last4 || ''}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Order Total</span>
              <span className="font-display font-bold text-[#0A1A3A] tabular-nums">
                {formatCurrency(order.totalPrice)}
              </span>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-[#E5E9F0] text-xs text-slate-600">
              <Truck className="w-4 h-4 text-[#1E6BFF]" />
              <span>Estimated delivery: 3–5 business days to {order.shippingAddress.city}</span>
            </div>
          </motion.div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to={order ? `/orders/${order.id}` : '/profile/orders'}
            className="bloop-btn-press h-11 px-6 rounded-xl bloop-gradient bloop-gradient-hover text-white font-semibold text-sm inline-flex items-center gap-2 shadow-sm"
          >
            <Package className="w-4 h-4" />
            Track Order
          </Link>
          <Link
            to="/shop"
            className="bloop-btn-press h-11 px-6 rounded-xl border-2 border-[#1E6BFF] text-[#1E6BFF] font-semibold text-sm inline-flex items-center hover:bg-blue-50"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
