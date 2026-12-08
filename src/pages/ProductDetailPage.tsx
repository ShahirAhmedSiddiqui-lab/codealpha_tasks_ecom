import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Trash2,
  Truck,
} from 'lucide-react';
import { apiFetch, apiGetCached, getCachedApiData, preloadImages } from '../api/client';
import { BLOOP_EASE } from '../components/common/MotionPrimitives';
import { ProductCard } from '../components/common/ProductCard';
import { ProductImage } from '../components/common/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import type { Product, Review } from '../types';
import { calcDiscountPercent, formatCurrency, formatDate } from '../utils/format';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews'>('description');
  const [loading, setLoading] = useState(true);
  const [justAdded, setJustAdded] = useState(false);

  // Review form state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadDetail = async (forceRefresh = false) => {
    if (!slug) return;
    const apiPath = `/products/${encodeURIComponent(slug)}`;
    const cached = forceRefresh
      ? null
      : getCachedApiData<{ product: Product; related: Product[]; reviews: Review[] }>(apiPath);

    if (cached) {
      setProduct(cached.product);
      setRelated(cached.related);
      setReviews(cached.reviews);
      setSelectedImage(0);
      setQuantity(1);
      setLoading(false);
    } else {
      setLoading(true);
    }

    try {
      const res = await apiGetCached<{ product: Product; related: Product[]; reviews: Review[] }>(apiPath, 30000);
      preloadImages([
        ...(res.product.images || []),
        ...res.related.map((r) => r.images?.[0]),
      ]);
      setProduct(res.product);
      setRelated(res.related);
      setReviews(res.reviews);
      if (!cached) {
        setSelectedImage(0);
        setQuantity(1);
      }
    } catch {
      if (!cached) setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 aspect-square bg-slate-100 rounded-2xl" />
          <div className="lg:col-span-6 space-y-4">
            <div className="h-8 bg-slate-200 rounded w-3/4" />
            <div className="h-5 bg-slate-100 rounded w-1/3" />
            <div className="h-10 bg-slate-200 rounded w-1/2" />
            <div className="h-24 bg-slate-100 rounded w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-16 text-center">
        <h1 className="font-display font-bold text-2xl text-[#0A1A3A]">Product not found</h1>
        <p className="text-slate-600 mt-2">This item may have been removed or is unavailable.</p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center justify-center h-11 px-6 rounded-xl bloop-gradient text-white font-semibold text-sm"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const discount = calcDiscountPercent(product.price, product.comparePrice);
  const outOfStock = product.stock <= 0;
  const maxQty = Math.min(product.stock, 10);
  const wishlisted = isWishlisted(product.id);

  const ratingBreakdown = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
    return { star, count, pct };
  });

  const handleBuyNow = async () => {
    await addToCart(product, quantity);
    navigate('/cart');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await apiFetch(`/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          rating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });
      showToast('Thank you! Your review is live.');
      setReviewTitle('');
      setReviewComment('');
      await loadDetail();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to post review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await apiFetch(`/reviews/${reviewId}`, { method: 'DELETE' });
      showToast('Review deleted', 'info');
      await loadDetail();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete review', 'error');
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-5 pb-20 md:pb-8 space-y-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500">
        <Link to="/" className="hover:text-[#1E6BFF]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/shop" className="hover:text-[#1E6BFF]">Shop</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-[#1E6BFF]">
          {product.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#0A1A3A] truncate">{product.name}</span>
      </nav>

      {/* Main Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-3">
          <div className="aspect-square rounded-2xl border border-[#E5E9F0] bg-white p-6 flex items-center justify-center overflow-hidden shadow-xs">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedImage}
                initial={{ opacity: 0.4, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.4, scale: 0.97 }}
                transition={{ duration: 0.18, ease: BLOOP_EASE }}
                className="w-full h-full flex items-center justify-center"
              >
                <ProductImage
                  src={product.images[selectedImage] || product.images[0]}
                  alt={product.name}
                  category={product.category}
                  priority
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`w-18 h-18 rounded-xl border-2 p-1.5 bg-white shrink-0 cursor-pointer transition-all duration-150 active:scale-95 ${
                    selectedImage === idx
                      ? 'border-[#1E6BFF] shadow-xs scale-[1.03]'
                      : 'border-[#E5E9F0] hover:border-slate-300'
                  }`}
                >
                  <ProductImage src={img} alt={`${product.name} view ${idx + 1}`} category={product.category} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Module */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1E6BFF]">
              {product.brand || product.category}
            </p>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#0A1A3A] mt-1">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 mt-2.5 text-sm">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(product.avgRating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-200 fill-slate-200'
                    }`}
                  />
                ))}
              </div>
              <span className="font-semibold text-[#0A1A3A] tabular-nums">{product.avgRating.toFixed(1)}</span>
              <span className="text-slate-500 tabular-nums">({product.numReviews} reviews)</span>
            </div>
          </div>

          {/* Price + Discount */}
          <div className="flex flex-wrap items-center gap-3 py-3 border-y border-[#E5E9F0]">
            <span className="font-display font-bold text-3xl text-[#0A1A3A] tabular-nums">
              {formatCurrency(product.price)}
            </span>
            {discount > 0 && product.comparePrice && (
              <>
                <span className="text-base text-slate-400 line-through tabular-nums">
                  {formatCurrency(product.comparePrice)}
                </span>
                <span className="bg-[#FF8A00] text-white text-xs font-bold px-3 py-1 rounded-full tabular-nums">
                  -{discount}% OFF
                </span>
              </>
            )}
          </div>

          {/* Stock Status */}
          <div>
            {outOfStock ? (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-red-50 text-red-600 text-xs font-semibold">
                Out of stock
              </span>
            ) : product.stock <= product.lowStockThreshold ? (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
                Only {product.stock} left in stock
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                In stock ({product.stock} available)
              </span>
            )}
          </div>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{product.description}</p>

          {/* Quantity + Buttons */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold text-[#0A1A3A]">Quantity</span>
              <div className="inline-flex items-center border border-[#E5E9F0] rounded-xl bg-[#F5F7FA]">
                <button
                  type="button"
                  disabled={outOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center text-[#0A1A3A] disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-semibold text-sm tabular-nums">{quantity}</span>
                <button
                  type="button"
                  disabled={outOfStock || quantity >= maxQty}
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center text-[#0A1A3A] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={outOfStock}
                onClick={async () => {
                  if (outOfStock) return;
                  setJustAdded(true);
                  setTimeout(() => setJustAdded(false), 1100);
                  await addToCart(product, quantity);
                }}
                className={`bloop-btn-press flex-1 min-w-[160px] h-12 px-6 rounded-xl text-white font-semibold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed shadow-sm ${
                  justAdded ? 'bg-emerald-600' : 'bloop-gradient bloop-gradient-hover'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4 bloop-badge-pop" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="bloop-btn-press flex-1 min-w-[140px] h-12 px-6 rounded-xl border-2 border-[#1E6BFF] text-[#1E6BFF] font-semibold text-sm hover:bg-blue-50 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              >
                Buy Now
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`bloop-btn-press w-12 h-12 rounded-xl border flex items-center justify-center cursor-pointer ${
                  wishlisted
                    ? 'border-red-200 bg-red-50 text-red-500'
                    : 'border-[#E5E9F0] bg-white text-slate-600 hover:border-red-200 hover:text-red-500'
                }`}
              >
                <Heart className={`w-5 h-5 transition-transform duration-200 ${wishlisted ? 'fill-red-500 scale-115' : ''}`} />
              </button>
            </div>
          </div>

          {/* Trust & Delivery Strip */}
          <div className="rounded-2xl bg-[#F5F7FA] border border-[#E5E9F0] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#1E6BFF] shrink-0" />
              <span>Free delivery ≥ Rs 2,000</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#1E6BFF] shrink-0" />
              <span>Cash on Delivery &amp; Card</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-[#1E6BFF] shrink-0" />
              <span>7-day easy returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Description & Reviews */}
      <section className="border-t border-[#E5E9F0] pt-8">
        <div className="flex items-center gap-6 border-b border-[#E5E9F0] mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('description')}
            className={`relative pb-3 text-sm sm:text-base font-display font-semibold transition-colors cursor-pointer ${
              activeTab === 'description'
                ? 'text-[#1E6BFF]'
                : 'text-slate-500 hover:text-[#0A1A3A]'
            }`}
          >
            Product Details
            {activeTab === 'description' && (
              <motion.span
                layoutId="pdpTabUnderline"
                transition={{ duration: 0.22, ease: BLOOP_EASE }}
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1E6BFF]"
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`relative pb-3 text-sm sm:text-base font-display font-semibold transition-colors cursor-pointer ${
              activeTab === 'reviews'
                ? 'text-[#1E6BFF]'
                : 'text-slate-500 hover:text-[#0A1A3A]'
            }`}
          >
            Customer Reviews ({reviews.length})
            {activeTab === 'reviews' && (
              <motion.span
                layoutId="pdpTabUnderline"
                transition={{ duration: 0.22, ease: BLOOP_EASE }}
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1E6BFF]"
              />
            )}
          </button>
        </div>

        {activeTab === 'description' ? (
          <div key="desc" className="max-w-3xl space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed bloop-reveal">
            <p>{product.description}</p>
            <div className="pt-2 flex flex-wrap gap-2 text-xs text-slate-500">
              <span>Category: {product.category}</span>
              <span aria-hidden="true">·</span>
              <span>Brand: {product.brand}</span>
              <span aria-hidden="true">·</span>
              <span>SKU: {product.slug.toUpperCase()}</span>
            </div>
          </div>
        ) : (
          <div key="revs" className="grid grid-cols-1 lg:grid-cols-12 gap-8 bloop-reveal">
            {/* Rating Summary */}
            <div className="lg:col-span-4 bg-[#F5F7FA] rounded-2xl border border-[#E5E9F0] p-5 space-y-4">
              <div className="flex items-baseline gap-3">
                <span className="font-display font-bold text-4xl text-[#0A1A3A] tabular-nums">
                  {product.avgRating.toFixed(1)}
                </span>
                <span className="text-sm text-slate-500">out of 5 ({product.numReviews} ratings)</span>
              </div>
              <div className="space-y-2">
                {ratingBreakdown.map((row) => (
                  <div key={row.star} className="flex items-center gap-2.5 text-xs">
                    <span className="w-8 font-semibold text-[#0A1A3A] tabular-nums">{row.star}★</span>
                    <div className="flex-1 h-2 rounded-full bg-white border border-[#E5E9F0] overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.4, ease: BLOOP_EASE }}
                        className="h-full bg-amber-400 rounded-full origin-left"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-slate-500 tabular-nums">{row.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews List & Form */}
            <div className="lg:col-span-8 space-y-6">
              {user ? (
                <form
                  onSubmit={handleSubmitReview}
                  className="bg-white rounded-2xl border border-[#E5E9F0] p-5 space-y-3"
                >
                  <h3 className="font-display font-semibold text-base text-[#0A1A3A]">Write a Review</h3>
                  <p className="text-xs text-slate-500">
                    Verified shoppers with a Delivered order for this product can submit a rating.
                  </p>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200 fill-slate-200'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="Review headline (optional)"
                    maxLength={100}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF]"
                  />
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience with this item..."
                    rows={3}
                    maxLength={1000}
                    className="w-full p-3.5 rounded-xl border border-[#E5E9F0] text-sm focus:outline-none focus:border-[#1E6BFF]"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="h-10 px-5 rounded-xl bloop-gradient text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {submittingReview ? 'Submitting...' : 'Post Review'}
                  </button>
                </form>
              ) : (
                <div className="bg-[#F5F7FA] rounded-2xl border border-[#E5E9F0] p-4 flex items-center justify-between gap-4">
                  <span className="text-sm text-slate-600">Sign in to write a verified product review.</span>
                  <Link to="/login" className="text-sm font-semibold text-[#1E6BFF] hover:underline whitespace-nowrap">
                    Sign In
                  </Link>
                </div>
              )}

              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">No written reviews yet. Be the first after delivery!</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="bg-white rounded-2xl border border-[#E5E9F0] p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-[#0A1A3A]">{rev.userName}</span>
                          <span className="text-xs text-slate-400">· {formatDate(rev.createdAt)}</span>
                        </div>
                        {(user?.id === rev.userId || user?.role === 'admin') && (
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev.id)}
                            aria-label="Delete review"
                            className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200 fill-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      {rev.title && <p className="font-semibold text-sm text-[#0A1A3A]">{rev.title}</p>}
                      {rev.comment && <p className="text-sm text-slate-600">{rev.comment}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="border-t border-[#E5E9F0] pt-8">
          <h2 className="font-display font-semibold text-xl sm:text-2xl text-[#0A1A3A] mb-4">
            Related Products
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {related.map((item, idx) => (
              <ProductCard key={item.id} product={item} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Purchase Bar */}
      <div className="md:hidden fixed bottom-[58px] left-0 right-0 z-30 bg-white border-t border-[#E5E9F0] px-4 py-2.5 flex items-center justify-between gap-3">
        <div>
          <span className="block text-[11px] text-slate-500">Price</span>
          <span className="font-display font-bold text-lg text-[#0A1A3A] tabular-nums">
            {formatCurrency(product.price)}
          </span>
        </div>
        <button
          type="button"
          disabled={outOfStock}
          onClick={() => addToCart(product, quantity)}
          className="h-10 px-6 rounded-xl bloop-gradient text-white font-semibold text-sm disabled:opacity-50"
        >
          {outOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
