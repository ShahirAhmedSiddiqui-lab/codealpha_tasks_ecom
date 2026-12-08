import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, ShoppingCart, Star } from 'lucide-react';
import type { Product } from '../../types';
import { calcDiscountPercent, formatCurrency } from '../../utils/format';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  index?: number;
}

export function ProductCard({ product, priority = false, index = 0 }: ProductCardProps) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [justAdded, setJustAdded] = useState(false);

  const discount = calcDiscountPercent(product.price, product.comparePrice);
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;

  const formattedReviewCount =
    product.numReviews >= 1000
      ? `${(product.numReviews / 1000).toFixed(1)}k`
      : String(product.numReviews);

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (outOfStock) return;
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 950);
    await addToCart(product, 1);
  };

  return (
    <article
      style={{ '--stagger-index': Math.min(index, 7) } as React.CSSProperties}
      className="group relative bg-white rounded-2xl bloop-card-shadow bloop-stagger-card border border-[#E5E9F0]/80 hover:border-[#1E6BFF]/40 p-3.5 sm:p-4 flex flex-col justify-between hover:-translate-y-1"
    >
      {/* Wishlist Heart top-right */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleWishlist(product.id);
        }}
        aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-slate-200/80 flex items-center justify-center text-slate-500 hover:text-red-500 active:scale-90 transition-all duration-150 cursor-pointer shadow-xs"
      >
        <Heart
          className={`w-4 h-4 transition-transform duration-200 ${
            wishlisted ? 'fill-red-500 text-red-500 scale-115' : 'group-hover:scale-105'
          }`}
        />
      </button>

      {/* Product Image */}
      <Link
        to={`/product/${product.slug}`}
        className="block aspect-square w-full rounded-xl overflow-hidden bg-white mb-3 flex items-center justify-center"
      >
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          category={product.category}
          priority={priority}
          className="transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        />
      </Link>

      {/* Defined Non-Overlapping Rows */}
      <div className="flex flex-col flex-1">
        <Link to={`/product/${product.slug}`} className="block">
          <h3 className="font-display font-semibold text-[15px] sm:text-base text-[#0A1A3A] leading-snug line-clamp-1 group-hover:text-[#1E6BFF] transition-colors duration-150">
            {product.name}
          </h3>
        </Link>

        <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5 line-clamp-1">{product.brand || product.category}</p>

        {/* Rating row */}
        <div className="flex items-center gap-1 mt-1.5 text-xs text-slate-600 tabular-nums">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0 transition-transform duration-200 group-hover:scale-110" />
          <span className="font-semibold text-[#0A1A3A]">{product.avgRating.toFixed(1)}</span>
          <span className="text-slate-400">({formattedReviewCount})</span>
        </div>

        {/* Price row */}
        <div className="mt-2 flex items-baseline gap-2 flex-wrap">
          <span className="font-display font-bold text-[17px] sm:text-lg text-[#0A1A3A] tabular-nums">
            {formatCurrency(product.price)}
          </span>
          {discount > 0 && product.comparePrice && (
            <span className="text-xs text-slate-400 line-through tabular-nums">
              {formatCurrency(product.comparePrice)}
            </span>
          )}
        </div>

        {/* Bottom Action Row: Orange discount pill left + Round blue cart button right */}
        <div className="mt-3 pt-1 flex items-center justify-between gap-2">
          <div>
            {outOfStock ? (
              <span className="inline-block bg-slate-100 text-slate-600 text-[11px] font-semibold px-2.5 py-1 rounded-full">
                Out of stock
              </span>
            ) : discount > 0 ? (
              <span className="inline-block bg-[#FF8A00] text-white text-[11px] font-bold px-2.5 py-1 rounded-full tabular-nums">
                -{discount}% OFF
              </span>
            ) : product.stock <= product.lowStockThreshold ? (
              <span className="inline-block text-[11px] font-semibold text-amber-700">
                Only {product.stock} left
              </span>
            ) : (
              <span className="inline-block text-[11px] font-medium text-emerald-700">In stock</span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            aria-label={`Add ${product.name} to cart`}
            className={`w-10 h-10 rounded-full text-white flex items-center justify-center shrink-0 cursor-pointer disabled:cursor-not-allowed shadow-sm bloop-btn-press ${
              justAdded
                ? 'bg-emerald-600 scale-105'
                : 'bg-[#1E6BFF] hover:bg-[#1659DB] disabled:bg-slate-200 disabled:text-slate-400'
            }`}
          >
            {justAdded ? (
              <Check className="w-4 h-4 bloop-badge-pop" />
            ) : (
              <ShoppingCart className="w-4 h-4 transition-transform duration-150 group-hover:scale-105" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
