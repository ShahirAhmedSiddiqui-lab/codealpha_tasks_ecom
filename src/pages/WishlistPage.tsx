import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2 } from 'lucide-react';
import { EmptyState } from '../components/common/Feedback';
import { ProductImage } from '../components/common/ProductImage';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatCurrency } from '../utils/format';

export function WishlistPage() {
  const { products, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 space-y-6">
      <div className="pb-4 border-b border-[#E5E9F0]">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#0A1A3A]">
          My Wishlist ({products.length})
        </h1>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="Nothing saved yet"
          description="Nothing saved yet. Tap the heart on any product to bookmark it for later."
          actionLabel="Explore Products"
          onAction={() => navigate('/shop')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {products.map((product, idx) => (
            <div
              key={product.id}
              style={{ '--stagger-index': Math.min(idx, 7) } as React.CSSProperties}
              className="group bg-white rounded-2xl border border-[#E5E9F0] hover:border-[#1E6BFF]/40 bloop-card-shadow bloop-stagger-card hover:-translate-y-1 p-4 flex flex-col justify-between"
            >
              <div>
                <Link to={`/product/${product.slug}`} className="block aspect-square rounded-xl overflow-hidden mb-3">
                  <ProductImage
                    src={product.images[0]}
                    alt={product.name}
                    category={product.category}
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                </Link>
                <Link to={`/product/${product.slug}`}>
                  <h2 className="font-display font-semibold text-base text-[#0A1A3A] line-clamp-1 group-hover:text-[#1E6BFF] transition-colors">
                    {product.name}
                  </h2>
                </Link>
                <p className="text-xs text-slate-500 mt-0.5">{product.brand}</p>
                <p className="font-display font-bold text-lg text-[#0A1A3A] mt-2 tabular-nums">
                  {formatCurrency(product.price)}
                </p>
              </div>

              <div className="pt-4 flex items-center gap-2">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => addToCart(product, 1)}
                  className="bloop-btn-press flex-1 h-10 rounded-xl bloop-gradient bloop-gradient-hover text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={`Remove ${product.name}`}
                  className="bloop-btn-press w-10 h-10 rounded-xl border border-[#E5E9F0] text-slate-500 hover:text-red-600 hover:border-red-200 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
