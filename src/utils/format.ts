import type { CategoryName, OrderStatus } from '../types';

export const CURRENCY_SYMBOL = import.meta.env.VITE_CURRENCY_SYMBOL || 'Rs';
export const CURRENCY_CODE = import.meta.env.VITE_CURRENCY_CODE || 'PKR';

export const CATEGORIES: CategoryName[] = [
  'Mobiles',
  'Electronics',
  'Fashion',
  'Home & Living',
  'Beauty',
  'Groceries',
];

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  Pending: 'bg-slate-100 text-slate-700',
  Processing: 'bg-blue-50 text-[#1E6BFF]',
  Shipped: 'bg-indigo-50 text-indigo-700',
  Delivered: 'bg-emerald-50 text-emerald-700',
  Cancelled: 'bg-red-50 text-red-600',
};

export function formatCurrency(amount: number): string {
  const rounded = Math.round(Number(amount) || 0);
  return `${CURRENCY_SYMBOL} ${rounded.toLocaleString('en-PK')}`;
}

export function calcDiscountPercent(price: number, comparePrice: number | null): number {
  if (!comparePrice || comparePrice <= price) return 0;
  return Math.round(((comparePrice - price) / comparePrice) * 100);
}

export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-PK', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-PK', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function luhnCheck(num: string): boolean {
  const digits = num.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

export function formatCardInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiryInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}
