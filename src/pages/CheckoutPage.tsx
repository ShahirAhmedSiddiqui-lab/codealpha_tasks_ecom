import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CheckCircle2, CreditCard, Info, Loader2, Lock } from 'lucide-react';
import { apiFetch } from '../api/client';
import { ProductImage } from '../components/common/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import type { CartSummary, Order } from '../types';
import { formatCardInput, formatCurrency, formatExpiryInput, luhnCheck } from '../utils/format';

export function CheckoutPage() {
  const { user, refreshUser } = useAuth();
  const { items, summary, refreshCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState<'shipping' | 'payment' | 'review'>('shipping');
  const [serverSummary, setServerSummary] = useState<CartSummary>(summary);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Shipping fields
  const defaultAddr = user?.addresses.find((a) => a.isDefault) || user?.addresses[0];
  const [fullName, setFullName] = useState(defaultAddr?.fullName || user?.name || '');
  const [phone, setPhone] = useState(defaultAddr?.phone || user?.phone || '');
  const [line1, setLine1] = useState(defaultAddr?.line1 || '');
  const [city, setCity] = useState(defaultAddr?.city || '');
  const [province, setProvince] = useState(defaultAddr?.province || '');
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode || '');
  const [saveAddress, setSaveAddress] = useState(true);

  // Payment fields
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'CARD'>('COD');
  const [cardHolder, setCardHolder] = useState(user?.name || '');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  useEffect(() => {
    apiFetch<CartSummary>('/orders/summary', { method: 'POST' })
      .then((res) => setServerSummary(res))
      .catch(() => setServerSummary(summary));
  }, [summary]);

  if (items.length === 0) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="font-display font-bold text-2xl text-[#0A1A3A]">Your cart is empty</h1>
        <p className="text-slate-600 mt-2">Add items to your cart before proceeding to checkout.</p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center justify-center h-11 px-6 rounded-xl bloop-gradient text-white font-semibold text-sm"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const shippingValid =
    fullName.trim().length >= 2 &&
    phone.trim().length >= 7 &&
    line1.trim().length >= 5 &&
    city.trim().length >= 2 &&
    province.trim().length >= 2 &&
    postalCode.trim().length >= 3;

  const cleanCardDigits = cardNumber.replace(/\s+/g, '');
  const cardValid =
    paymentMethod === 'COD' ||
    (cardHolder.trim().length >= 2 &&
      luhnCheck(cleanCardDigits) &&
      /^\d{2}\/\d{2}$/.test(expiry) &&
      /^\d{3}$/.test(cvv));

  const selectSavedAddress = (addrId: string) => {
    const found = user?.addresses.find((a) => a.id === addrId);
    if (!found) return;
    setFullName(found.fullName);
    setPhone(found.phone);
    setLine1(found.line1);
    setCity(found.city);
    setProvince(found.province);
    setPostalCode(found.postalCode);
    setSaveAddress(false);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!shippingValid) {
      setStep('shipping');
      setErrorMsg('Please complete all required shipping address fields.');
      return;
    }
    if (!cardValid) {
      setStep('payment');
      setErrorMsg('Please enter valid demo card details.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ order: Order }>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          shippingAddress: { fullName, phone, line1, city, province, postalCode },
          saveAddress,
          paymentMethod,
          cardDetails:
            paymentMethod === 'CARD'
              ? { cardHolder, cardNumber: cleanCardDigits, expiry, cvv }
              : undefined,
        }),
      });
      await Promise.all([refreshCart(), refreshUser()]);
      showToast(`Order ${res.order.orderNumber} placed!`);
      navigate(`/order-success/${res.order.id}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to place order';
      setErrorMsg(msg);
      if (msg.toLowerCase().includes('card') || msg.toLowerCase().includes('declined')) {
        setStep('payment');
      }
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const steps: Array<{ id: 'shipping' | 'payment' | 'review'; label: string; num: number }> = [
    { id: 'shipping', label: 'Shipping', num: 1 },
    { id: 'payment', label: 'Payment', num: 2 },
    { id: 'review', label: 'Review', num: 3 },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5E9F0]">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#0A1A3A]">Checkout</h1>

        {/* Stepper */}
        <div className="flex items-center gap-2 sm:gap-4">
          {steps.map((s, idx) => {
            const active = step === s.id;
            return (
              <React.Fragment key={s.id}>
                <button
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`flex items-center gap-2 text-xs sm:text-sm font-semibold cursor-pointer ${
                    active ? 'text-[#1E6BFF]' : 'text-slate-500'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      active ? 'bg-[#1E6BFF] text-white' : 'bg-[#F5F7FA] text-slate-600 border border-[#E5E9F0]'
                    }`}
                  >
                    {s.num}
                  </span>
                  <span>{s.label}</span>
                </button>
                {idx < steps.length - 1 && <span className="w-6 h-px bg-[#E5E9F0]" />}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <div role="alert" className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm font-medium">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Shipping Section */}
          <section className="bg-white rounded-2xl border border-[#E5E9F0] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display font-semibold text-lg text-[#0A1A3A]">1. Shipping Address</h2>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFullName(user?.name || 'Ayesha Khan');
                    setPhone('0300-5550142');
                    setLine1('House 14, Street 6, Gulberg III');
                    setCity('Lahore');
                    setProvince('Punjab');
                    setPostalCode('54660');
                  }}
                  className="text-xs font-semibold text-[#1E6BFF] hover:underline cursor-pointer"
                >
                  Fill Sample Address
                </button>
                {shippingValid && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
              </div>
            </div>

            {user && user.addresses.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-500">Saved Addresses</span>
                <div className="flex flex-wrap gap-2">
                  {user.addresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => selectSavedAddress(addr.id)}
                      className="px-3 py-2 rounded-xl border border-[#E5E9F0] hover:border-[#1E6BFF] bg-[#F5F7FA] text-xs text-left cursor-pointer"
                    >
                      <span className="font-semibold text-[#0A1A3A] block">{addr.label} — {addr.city}</span>
                      <span className="text-slate-500">{addr.line1}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF] focus:ring-2 focus:ring-[#1E6BFF]/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF] focus:ring-2 focus:ring-[#1E6BFF]/20"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Street Address *</label>
                <input
                  type="text"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="House, street, sector/block"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF] focus:ring-2 focus:ring-[#1E6BFF]/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Lahore / Karachi / Islamabad"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF] focus:ring-2 focus:ring-[#1E6BFF]/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Province *</label>
                  <input
                    type="text"
                    required
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    placeholder="Punjab"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF] focus:ring-2 focus:ring-[#1E6BFF]/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Postal Code *</label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="54660"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm tabular-nums focus:outline-none focus:border-[#1E6BFF] focus:ring-2 focus:ring-[#1E6BFF]/20"
                  />
                </div>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={saveAddress}
                onChange={(e) => setSaveAddress(e.target.checked)}
                className="w-4 h-4 accent-[#1E6BFF]"
              />
              <span>Save this address to my profile</span>
            </label>
          </section>

          {/* 2. Payment Method */}
          <section className="bg-white rounded-2xl border border-[#E5E9F0] p-5 sm:p-6 space-y-4">
            <h2 className="font-display font-semibold text-lg text-[#0A1A3A]">2. Payment Method</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('COD');
                  setStep('review');
                }}
                className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all duration-150 active:scale-[0.99] cursor-pointer ${
                  paymentMethod === 'COD' ? 'border-[#1E6BFF] bg-blue-50/50 shadow-xs' : 'border-[#E5E9F0] hover:border-slate-300'
                }`}
              >
                <Banknote className="w-5 h-5 text-[#1E6BFF] mt-0.5 shrink-0" />
                <div>
                  <span className="font-semibold text-sm text-[#0A1A3A] block">Cash on Delivery</span>
                  <span className="text-xs text-slate-500">Pay cash when your order arrives at your doorstep.</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('CARD');
                  setStep('payment');
                }}
                className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all duration-150 active:scale-[0.99] cursor-pointer ${
                  paymentMethod === 'CARD' ? 'border-[#1E6BFF] bg-blue-50/50 shadow-xs' : 'border-[#E5E9F0] hover:border-slate-300'
                }`}
              >
                <CreditCard className="w-5 h-5 text-[#1E6BFF] mt-0.5 shrink-0" />
                <div>
                  <span className="font-semibold text-sm text-[#0A1A3A] block">Credit / Debit Card (Demo)</span>
                  <span className="text-xs text-slate-500">Simulated Visa/Mastercard authorization.</span>
                </div>
              </button>
            </div>

            {paymentMethod === 'CARD' && (
              <div className="rounded-2xl bg-[#F5F7FA] border border-[#E5E9F0] p-4 sm:p-5 space-y-4 bloop-reveal">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-200 text-amber-800 px-3.5 py-2.5 rounded-xl text-xs">
                  <div className="flex items-center gap-2 font-semibold">
                    <Info className="w-4 h-4 shrink-0" />
                    <span>Demo payment – no real charge</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCardHolder(fullName || 'Ayesha Khan');
                        setCardNumber('4242 4242 4242 4242');
                        setExpiry('12/28');
                        setCvv('123');
                      }}
                      className="underline font-semibold text-[#1E6BFF] cursor-pointer"
                    >
                      Fill Test Success
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => {
                        setCardHolder(fullName || 'Ayesha Khan');
                        setCardNumber('4000 0000 0000 0002');
                        setExpiry('12/28');
                        setCvv('123');
                      }}
                      className="underline font-semibold text-red-600 cursor-pointer"
                    >
                      Fill Test Decline
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Card Holder Name *</label>
                    <input
                      type="text"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="Name on card"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] bg-white text-sm focus:outline-none focus:border-[#1E6BFF]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Card Number *</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                      placeholder="4242 4242 4242 4242"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] bg-white font-mono text-sm tabular-nums focus:outline-none focus:border-[#1E6BFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Expiry (MM/YY) *</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={expiry}
                      onChange={(e) => setExpiry(formatExpiryInput(e.target.value))}
                      placeholder="12/28"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] bg-white font-mono text-sm tabular-nums focus:outline-none focus:border-[#1E6BFF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">CVV *</label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={3}
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                      placeholder="123"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] bg-white font-mono text-sm tabular-nums focus:outline-none focus:border-[#1E6BFF]"
                    />
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Sticky Order Summary */}
        <aside className="lg:col-span-4 bg-[#F5F7FA] rounded-2xl border border-[#E5E9F0] p-5 sm:p-6 space-y-4 lg:sticky lg:top-6">
          <h2 className="font-display font-bold text-lg text-[#0A1A3A]">Order Summary</h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-[#E5E9F0]">
                <div className="w-12 h-12 rounded-lg border border-[#E5E9F0] bg-white p-1 shrink-0">
                  <ProductImage src={product.images[0]} alt={product.name} category={product.category} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#0A1A3A] truncate">{product.name}</p>
                  <p className="text-xs text-slate-500 tabular-nums">Qty: {quantity}</p>
                </div>
                <span className="text-xs font-bold text-[#0A1A3A] tabular-nums shrink-0">
                  {formatCurrency(product.price * quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm pt-2 border-t border-[#E5E9F0]">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-[#0A1A3A] tabular-nums">{formatCurrency(serverSummary.itemsPrice)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span className="font-semibold text-[#0A1A3A] tabular-nums">
                {serverSummary.shippingPrice === 0 ? 'Free' : formatCurrency(serverSummary.shippingPrice)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax (5%)</span>
              <span className="font-semibold text-[#0A1A3A] tabular-nums">{formatCurrency(serverSummary.taxPrice)}</span>
            </div>
            <div className="pt-2.5 border-t border-[#E5E9F0] flex justify-between items-baseline">
              <span className="font-display font-bold text-base text-[#0A1A3A]">Total</span>
              <span className="font-display font-bold text-xl text-[#1E6BFF] tabular-nums">
                {formatCurrency(serverSummary.totalPrice)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !shippingValid || !cardValid}
            className="bloop-btn-press w-full h-12 rounded-xl bloop-gradient bloop-gradient-hover text-white font-semibold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed shadow-sm"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Placing Order...
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                Place Order ({formatCurrency(serverSummary.totalPrice)})
              </>
            )}
          </button>
        </aside>
      </form>
    </div>
  );
}
