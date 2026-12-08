import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, SlidersHorizontal, Star, X } from 'lucide-react';
import { apiGetCached, getCachedApiData, preloadImages } from '../api/client';
import { EmptyState, ProductCardSkeleton } from '../components/common/Feedback';
import { BLOOP_EASE } from '../components/common/MotionPrimitives';
import { ProductCard } from '../components/common/ProductCard';
import type { Product } from '../types';
import { CATEGORIES, formatCurrency } from '../utils/format';

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const rating = searchParams.get('rating') || '';
  const inStock = searchParams.get('inStock') === 'true';
  const onSale = searchParams.get('onSale') === 'true';
  const sort = searchParams.get('sort') || 'newest';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [localMin, setLocalMin] = useState(minPrice);
  const [localMax, setLocalMax] = useState(maxPrice);

  useEffect(() => {
    setLocalMin(minPrice);
    setLocalMax(maxPrice);
  }, [minPrice, maxPrice]);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams();
    if (q) qs.set('q', q);
    if (category) qs.set('category', category);
    if (minPrice) qs.set('minPrice', minPrice);
    if (maxPrice) qs.set('maxPrice', maxPrice);
    if (rating) qs.set('rating', rating);
    if (inStock) qs.set('inStock', 'true');
    if (onSale) qs.set('onSale', 'true');
    if (sort) qs.set('sort', sort);
    qs.set('page', String(page));
    qs.set('limit', '12');

    const apiPath = `/products?${qs.toString()}`;
    const cached = getCachedApiData<{ products: Product[]; total: number; pages: number }>(apiPath);
    if (cached) {
      setProducts(cached.products);
      setTotal(cached.total);
      setPages(cached.pages);
      setLoading(false);
    } else {
      setLoading(true);
    }

    apiGetCached<{ products: Product[]; total: number; pages: number }>(apiPath, 30000)
      .then((res) => {
        if (!active) return;
        preloadImages(res.products.map((p) => p.images?.[0]));
        setProducts(res.products);
        setTotal(res.total);
        setPages(res.pages);
      })
      .catch(() => {
        if (!active || cached) return;
        setProducts([]);
        setTotal(0);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, category, minPrice, maxPrice, rating, inStock, onSale, sort, page]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value === null || value === '') next.delete(key);
    else next.set(key, value);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams({});
  };

  const applyPrice = () => {
    const next = new URLSearchParams(searchParams);
    if (localMin) next.set('minPrice', localMin);
    else next.delete('minPrice');
    if (localMax) next.set('maxPrice', localMax);
    else next.delete('maxPrice');
    next.delete('page');
    setSearchParams(next);
  };

  const activeChips: Array<{ label: string; onClear: () => void }> = [];
  if (q) activeChips.push({ label: `Search: "${q}"`, onClear: () => updateParam('q', null) });
  if (category) activeChips.push({ label: category, onClear: () => updateParam('category', null) });
  if (minPrice || maxPrice) {
    activeChips.push({
      label: `Price: ${minPrice ? formatCurrency(Number(minPrice)) : 'Rs 0'} - ${maxPrice ? formatCurrency(Number(maxPrice)) : 'Any'}`,
      onClear: () => {
        const next = new URLSearchParams(searchParams);
        next.delete('minPrice');
        next.delete('maxPrice');
        next.delete('page');
        setSearchParams(next);
      },
    });
  }
  if (rating) activeChips.push({ label: `${rating}★ & up`, onClear: () => updateParam('rating', null) });
  if (inStock) activeChips.push({ label: 'In stock', onClear: () => updateParam('inStock', null) });
  if (onSale) activeChips.push({ label: 'On sale', onClear: () => updateParam('onSale', null) });

  const filterControls = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-semibold text-base text-[#0A1A3A]">Filters</h2>
        {activeChips.length > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-[#1E6BFF] hover:underline cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Category */}
      <div className="border-t border-[#E5E9F0] pt-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Category</h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2.5 text-sm text-[#0A1A3A] cursor-pointer">
            <input
              type="radio"
              name="category"
              checked={!category}
              onChange={() => updateParam('category', null)}
              className="accent-[#1E6BFF] w-4 h-4"
            />
            <span>All Categories</span>
          </label>
          {CATEGORIES.map((cat) => (
            <label key={cat} className="flex items-center gap-2.5 text-sm text-[#0A1A3A] cursor-pointer">
              <input
                type="radio"
                name="category"
                checked={category === cat}
                onChange={() => updateParam('category', cat)}
                className="accent-[#1E6BFF] w-4 h-4"
              />
              <span>{cat}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-[#E5E9F0] pt-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Price Range (Rs)</h3>
        <div className="grid grid-cols-2 gap-2 mb-3">
          <input
            type="number"
            min="0"
            value={localMin}
            onChange={(e) => setLocalMin(e.target.value)}
            placeholder="Min"
            aria-label="Minimum price"
            className="h-10 px-3 rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] text-sm tabular-nums focus:outline-none focus:border-[#1E6BFF]"
          />
          <input
            type="number"
            min="0"
            value={localMax}
            onChange={(e) => setLocalMax(e.target.value)}
            placeholder="Max"
            aria-label="Maximum price"
            className="h-10 px-3 rounded-xl border border-[#E5E9F0] bg-[#F5F7FA] text-sm tabular-nums focus:outline-none focus:border-[#1E6BFF]"
          />
        </div>
        <input
          type="range"
          min="500"
          max="450000"
          step="2500"
          value={localMax || '450000'}
          onChange={(e) => setLocalMax(e.target.value)}
          aria-label="Max price slider"
          className="w-full accent-[#1E6BFF] mb-2"
        />
        <button
          type="button"
          onClick={applyPrice}
          className="w-full h-9 rounded-xl border border-[#1E6BFF] text-[#1E6BFF] font-semibold text-xs hover:bg-blue-50 transition-colors cursor-pointer"
        >
          Apply Price
        </button>
      </div>

      {/* Rating */}
      <div className="border-t border-[#E5E9F0] pt-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Minimum Rating</h3>
        <div className="space-y-2">
          {['4', '3'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => updateParam('rating', rating === r ? null : r)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-colors cursor-pointer ${
                rating === r
                  ? 'border-[#1E6BFF] bg-blue-50 text-[#1E6BFF] font-semibold'
                  : 'border-[#E5E9F0] text-[#0A1A3A] hover:bg-[#F5F7FA]'
              }`}
            >
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{r}★ &amp; up</span>
            </button>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="border-t border-[#E5E9F0] pt-4 space-y-3">
        <label className="flex items-center justify-between text-sm text-[#0A1A3A] cursor-pointer">
          <span>In stock only</span>
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : null)}
            className="w-4 h-4 accent-[#1E6BFF]"
          />
        </label>
        <label className="flex items-center justify-between text-sm text-[#0A1A3A] cursor-pointer">
          <span>On sale only</span>
          <input
            type="checkbox"
            checked={onSale}
            onChange={(e) => updateParam('onSale', e.target.checked ? 'true' : null)}
            className="w-4 h-4 accent-[#1E6BFF]"
          />
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-5">
      {/* Breadcrumb & Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E5E9F0]">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500">
          <Link to="/" className="hover:text-[#1E6BFF]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/shop" className="hover:text-[#1E6BFF]">Shop</Link>
          {category && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="font-semibold text-[#0A1A3A]">{category}</span>
            </>
          )}
        </nav>

        <span className="text-xs sm:text-sm font-medium text-slate-600 tabular-nums">
          {total} {total === 1 ? 'product' : 'products'}
        </span>
      </div>

      <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="bg-white rounded-2xl border border-[#E5E9F0] p-5 sticky top-6">
            {filterControls}
          </div>
        </aside>

        {/* Main Listing */}
        <div className="lg:col-span-9 space-y-5">
          {/* Top Bar: Active Filter Chips + Mobile Filter Button + Sort */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden h-10 px-4 rounded-xl border border-[#E5E9F0] bg-white text-sm font-semibold text-[#0A1A3A] inline-flex items-center gap-2"
              >
                <SlidersHorizontal className="w-4 h-4 text-[#1E6BFF]" />
                Filters
              </button>

              <AnimatePresence initial={false}>
                {activeChips.map((chip) => (
                  <motion.button
                    key={chip.label}
                    layout
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.16, ease: BLOOP_EASE }}
                    type="button"
                    onClick={chip.onClear}
                    className="h-8 px-3 rounded-full bg-[#EBF3FF] text-[#1E6BFF] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-blue-100 active:scale-95 transition-colors cursor-pointer"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3.5 h-3.5" />
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <label htmlFor="sort-select" className="text-xs sm:text-sm text-slate-500 whitespace-nowrap">
                Sort by:
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="h-10 px-3 rounded-xl border border-[#E5E9F0] bg-white text-sm font-medium text-[#0A1A3A] focus:outline-none focus:border-[#1E6BFF]"
              >
                <option value="newest">Newest</option>
                <option value="trending">Trending</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="discount">Biggest Discount</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="No products found"
              description="No products found. Try different keywords or adjust your active filters."
              actionLabel="Reset Filters"
              onAction={clearAllFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
                {products.map((product, idx) => (
                  <ProductCard key={product.id} product={product} priority={idx < 12} index={idx} />
                ))}
              </div>

              {/* Pagination */}
              {pages > 1 && (
                <div className="pt-4 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParam('page', String(page - 1))}
                    className="h-10 px-3.5 sm:px-4 rounded-xl border border-[#E5E9F0] text-sm font-medium text-[#0A1A3A] disabled:opacity-40 hover:bg-[#F5F7FA] cursor-pointer"
                  >
                    Previous
                  </button>
                  {(() => {
                    const tokens: Array<number | 'ellipsis-left' | 'ellipsis-right'> = [];
                    if (pages <= 7) {
                      for (let i = 1; i <= pages; i++) tokens.push(i);
                    } else {
                      tokens.push(1);
                      if (page > 3) tokens.push('ellipsis-left');
                      const start = Math.max(2, page - 1);
                      const end = Math.min(pages - 1, page + 1);
                      for (let i = start; i <= end; i++) tokens.push(i);
                      if (page < pages - 2) tokens.push('ellipsis-right');
                      tokens.push(pages);
                    }
                    return tokens.map((tok) => {
                      if (typeof tok !== 'number') {
                        return (
                          <span key={tok} className="w-8 h-10 inline-flex items-center justify-center text-sm text-slate-400">
                            ...
                          </span>
                        );
                      }
                      return (
                        <button
                          key={tok}
                          type="button"
                          onClick={() => updateParam('page', String(tok))}
                          className={`w-10 h-10 rounded-xl text-sm font-semibold tabular-nums cursor-pointer ${
                            tok === page
                              ? 'bg-[#1E6BFF] text-white'
                              : 'border border-[#E5E9F0] text-[#0A1A3A] hover:bg-[#F5F7FA]'
                          }`}
                        >
                          {tok}
                        </button>
                      );
                    });
                  })()}
                  <button
                    type="button"
                    disabled={page >= pages}
                    onClick={() => updateParam('page', String(page + 1))}
                    className="h-10 px-3.5 sm:px-4 rounded-xl border border-[#E5E9F0] text-sm font-medium text-[#0A1A3A] disabled:opacity-40 hover:bg-[#F5F7FA] cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Slide-Up Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end">
          <div className="fixed inset-0 bg-[#0A1A3A]/50 backdrop-blur-[2px] bloop-backdrop-in" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative bg-white rounded-t-3xl max-h-[85vh] overflow-y-auto p-5 shadow-2xl bloop-drawer-up">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E5E9F0]">
              <span className="font-display font-bold text-base text-[#0A1A3A]">Filter Products</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-9 h-9 rounded-full flex items-center justify-center bg-[#F5F7FA] text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterControls}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full h-11 rounded-xl bloop-gradient text-white font-semibold text-sm"
            >
              Show {total} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
