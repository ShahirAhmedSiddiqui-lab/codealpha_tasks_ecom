import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, ShieldCheck, Trash2, Truck } from 'lucide-react';
import { EmptyState } from '../components/common/Feedback';
import { BLOOP_EASE } from '../components/common/MotionPrimitives';
import { ProductImage } from '../components/common/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/format';

export function CartPage() {
  const { items, summary, itemCount, updateQuantity, removeItem, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const remainingForFreeShipping = Math.max(0, summary.freeShippingThreshold - summary.itemsPrice);
  const progressPct = Math.min(100, Math.round((summary.itemsPrice / summary.freeShippingThreshold) * 100));

  if (items.length === 0) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
        <EmptyState
          title="Your cart is feeling light!"
          description="Looks like you haven't added anything to your Bloop cart yet. Explore trending gadgets, fashion, and everyday essentials."
          actionLabel="Start Shopping"
          onAction={() => navigate('/shop')}
        />
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6">
      <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#E5E9F0]">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#0A1A3A]">
          Your Cart ({itemCount} {itemCount === 1 ? 'item' : 'items'})
        </h1>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs sm:text-sm font-medium text-slate-500 hover:text-red-600 cursor-pointer"
        >
          Clear Cart
        </button>
      </div>

      <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Line Items */}
        <div className="lg:col-span-8 space-y-4">
          <AnimatePresence initial={false}>
            {items.map(({ product, quantity }) => {
              const maxQty = Math.min(product.stock, 10);
              return (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -24, scale: 0.97 }}
                  transition={{ duration: 0.2, ease: BLOOP_EASE }}
                  className="bg-white rounded-2xl border border-[#E5E9F0] bloop-card-shadow p-4 flex items-center gap-4"
                >
                  <Link
                    to={`/product/${product.slug}`}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border border-[#E5E9F0] bg-white p-1.5 shrink-0 overflow-hidden"
                  >
                    <ProductImage src={product.images[0]} alt={product.name} category={product.category} />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-1">
                    <Link
                      to={`/product/${product.slug}`}
                      className="font-display font-semibold text-sm sm:text-base text-[#0A1A3A] hover:text-[#1E6BFF] line-clamp-1 transition-colors"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-slate-500">{product.brand || product.category}</p>
                    <p className="text-sm font-semibold text-[#1E6BFF] tabular-nums">
                      {formatCurrency(product.price)} each
                    </p>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center border border-[#E5E9F0] rounded-xl bg-[#F5F7FA]">
                        <button
                          type="button"
                          disabled={quantity <= 1}
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-9 h-9 flex items-center justify-center text-[#0A1A3A] disabled:opacity-40 active:scale-90 transition-transform cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          disabled={quantity >= maxQty}
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-9 h-9 flex items-center justify-center text-[#0A1A3A] disabled:opacity-40 active:scale-90 transition-transform cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-display font-bold text-base text-[#0A1A3A] tabular-nums">
                          {formatCurrency(product.price * quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(product.id)}
                          aria-label={`Remove ${product.name}`}
                          className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 active:scale-90 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Sticky Order Summary */}
        <aside className="lg:col-span-4 bg-[#F5F7FA] rounded-2xl border border-[#E5E9F0] p-5 sm:p-6 space-y-5 lg:sticky lg:top-6">
          <h2 className="font-display font-bold text-lg text-[#0A1A3A]">Order Summary</h2>

          {/* Free delivery progress */}
          <div className="bg-white rounded-xl border border-[#E5E9F0] p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#0A1A3A]">
              <Truck className="w-4 h-4 text-[#1E6BFF] shrink-0" />
              {remainingForFreeShipping > 0 ? (
                <span>
                  Add <strong className="text-[#1E6BFF]">{formatCurrency(remainingForFreeShipping)}</strong> more for free delivery
                </span>
              ) : (
                <span className="text-emerald-700 font-semibold">You unlocked Free Delivery!</span>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bloop-gradient rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-[#0A1A3A] tabular-nums">{formatCurrency(summary.itemsPrice)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span className="font-semibold text-[#0A1A3A] tabular-nums">
                {summary.shippingPrice === 0 ? (
                  <span className="text-emerald-700">Free</span>
                ) : (
                  formatCurrency(summary.shippingPrice)
                )}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax (5%)</span>
              <span className="font-semibold text-[#0A1A3A] tabular-nums">{formatCurrency(summary.taxPrice)}</span>
            </div>
            <div className="pt-3 border-t border-[#E5E9F0] flex justify-between items-baseline">
              <span className="font-display font-bold text-base text-[#0A1A3A]">Total</span>
              <span className="font-display font-bold text-xl text-[#1E6BFF] tabular-nums">
                {formatCurrency(summary.totalPrice)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!user) {
                navigate('/login', { state: { from: '/checkout' } });
              } else {
                navigate('/checkout');
              }
            }}
            className="bloop-btn-press w-full h-12 rounded-xl bloop-gradient bloop-gradient-hover text-white font-semibold text-sm cursor-pointer shadow-sm"
          >
            {user ? 'Proceed to Checkout' : 'Sign In to Checkout'}
          </button>

          <Link
            to="/shop"
            className="block text-center text-sm font-semibold text-[#1E6BFF] hover:underline"
          >
            Continue Shopping
          </Link>

          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 pt-1">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Safe Cash on Delivery &amp; Card Payments</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
