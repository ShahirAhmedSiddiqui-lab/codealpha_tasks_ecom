import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import type { Product } from '../types';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface WishlistContextValue {
  products: Product[];
  productIds: string[];
  loading: boolean;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [productIds, setProductIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshWishlist = useCallback(async () => {
    if (!user) {
      setProducts([]);
      setProductIds([]);
      return;
    }
    setLoading(true);
    try {
      const data = await apiFetch<{ products: Product[]; productIds: string[] }>('/wishlist');
      setProducts(data.products);
      setProductIds(data.productIds);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const isWishlisted = useCallback((id: string) => productIds.includes(id), [productIds]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        showToast('Sign in to save items to your wishlist', 'info');
        navigate('/login', { state: { from: window.location.pathname } });
        return;
      }

      const saved = productIds.includes(productId);
      try {
        if (saved) {
          await apiFetch(`/wishlist/${productId}`, { method: 'DELETE' });
          setProductIds((prev) => prev.filter((id) => id !== productId));
          setProducts((prev) => prev.filter((p) => p.id !== productId));
          showToast('Removed from wishlist', 'info');
        } else {
          await apiFetch(`/wishlist/${productId}`, { method: 'POST' });
          setProductIds((prev) => [...prev, productId]);
          await refreshWishlist();
          showToast('Saved to wishlist');
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Could not update wishlist', 'error');
      }
    },
    [user, productIds, showToast, navigate, refreshWishlist]
  );

  return (
    <WishlistContext.Provider
      value={{
        products,
        productIds,
        loading,
        isWishlisted,
        toggleWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
