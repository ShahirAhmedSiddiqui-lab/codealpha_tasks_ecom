import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import type { CartItem, CartSummary, Product } from '../types';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const GUEST_CART_KEY = 'bloop_guest_cart';

interface GuestStoredItem {
  productId: string;
  quantity: number;
  product: Product;
}

interface CartContextValue {
  items: CartItem[];
  summary: CartSummary;
  itemCount: number;
  loading: boolean;
  addToCart: (product: Product, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

function computeClientSummary(items: CartItem[]): CartSummary {
  const itemsPrice = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const freeShippingThreshold = 2000;
  const shippingPrice = itemsPrice === 0 || itemsPrice >= freeShippingThreshold ? 0 : 200;
  const taxPrice = Math.round(itemsPrice * 0.05);
  return {
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice: itemsPrice + shippingPrice + taxPrice,
    freeShippingThreshold,
  };
}

function readGuestCart(): GuestStoredItem[] {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items: GuestStoredItem[]) {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<CartItem[]>([]);
  const [summary, setSummary] = useState<CartSummary>({
    itemsPrice: 0,
    shippingPrice: 0,
    taxPrice: 0,
    totalPrice: 0,
    freeShippingThreshold: 2000,
  });
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (authLoading) return;
    if (!user) {
      const guest = readGuestCart();
      setItems(guest);
      setSummary(computeClientSummary(guest));
      return;
    }

    setLoading(true);
    try {
      const guest = readGuestCart();
      let data: { items: CartItem[]; summary: CartSummary };
      if (guest.length > 0) {
        data = await apiFetch<{ items: CartItem[]; summary: CartSummary }>('/cart/merge', {
          method: 'POST',
          body: JSON.stringify({
            items: guest.map((g) => ({ productId: g.productId, quantity: g.quantity })),
          }),
        });
        localStorage.removeItem(GUEST_CART_KEY);
      } else {
        data = await apiFetch<{ items: CartItem[]; summary: CartSummary }>('/cart');
      }
      setItems(data.items);
      setSummary(data.summary);
    } catch {
      // keep state
    } finally {
      setLoading(false);
    }
  }, [user, authLoading]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(
    async (product: Product, quantity = 1) => {
      if (product.stock <= 0) {
        showToast('This item is currently out of stock', 'error');
        return;
      }

      if (!user) {
        const guest = readGuestCart();
        const maxQty = Math.min(product.stock, 10);
        const existingIdx = guest.findIndex((i) => i.productId === product.id);
        if (existingIdx >= 0) {
          guest[existingIdx].quantity = Math.min(maxQty, guest[existingIdx].quantity + quantity);
          guest[existingIdx].product = product;
        } else {
          guest.push({ productId: product.id, quantity: Math.min(maxQty, quantity), product });
        }
        writeGuestCart(guest);
        setItems([...guest]);
        setSummary(computeClientSummary(guest));
        showToast('Added to your Bloop cart');
        return;
      }

      try {
        const data = await apiFetch<{ items: CartItem[]; summary: CartSummary }>('/cart/items', {
          method: 'POST',
          body: JSON.stringify({ productId: product.id, quantity }),
        });
        setItems(data.items);
        setSummary(data.summary);
        showToast('Added to your Bloop cart');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not add item', 'error');
      }
    },
    [user, showToast]
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!user) {
        const guest = readGuestCart();
        const idx = guest.findIndex((i) => i.productId === productId);
        if (idx >= 0) {
          const maxQty = Math.min(guest[idx].product.stock, 10);
          guest[idx].quantity = Math.max(1, Math.min(maxQty, quantity));
          writeGuestCart(guest);
          setItems([...guest]);
          setSummary(computeClientSummary(guest));
        }
        return;
      }

      try {
        const data = await apiFetch<{ items: CartItem[]; summary: CartSummary }>(`/cart/items/${productId}`, {
          method: 'PUT',
          body: JSON.stringify({ quantity }),
        });
        setItems(data.items);
        setSummary(data.summary);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not update quantity', 'error');
      }
    },
    [user, showToast]
  );

  const removeItem = useCallback(
    async (productId: string) => {
      if (!user) {
        const guest = readGuestCart().filter((i) => i.productId !== productId);
        writeGuestCart(guest);
        setItems(guest);
        setSummary(computeClientSummary(guest));
        showToast('Item removed from cart', 'info');
        return;
      }

      try {
        const data = await apiFetch<{ items: CartItem[]; summary: CartSummary }>(`/cart/items/${productId}`, {
          method: 'DELETE',
        });
        setItems(data.items);
        setSummary(data.summary);
        showToast('Item removed from cart', 'info');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not remove item', 'error');
      }
    },
    [user, showToast]
  );

  const clearCart = useCallback(async () => {
    if (!user) {
      localStorage.removeItem(GUEST_CART_KEY);
      setItems([]);
      setSummary(computeClientSummary([]));
      return;
    }
    try {
      const data = await apiFetch<{ items: CartItem[]; summary: CartSummary }>('/cart', { method: 'DELETE' });
      setItems(data.items);
      setSummary(data.summary);
    } catch {
      // ignore
    }
  }, [user]);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        summary,
        itemCount,
        loading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
