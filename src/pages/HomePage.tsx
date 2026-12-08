import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Headphones,
  Lamp,
  RotateCcw,
  ShieldCheck,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sparkles,
  Truck,
  Zap,
} from 'lucide-react';
import { apiGetCached, getCachedApiData, preloadImages } from '../api/client';
import { CountdownTimer, ProductCardSkeleton } from '../components/common/Feedback';
import { RevealSection } from '../components/common/MotionPrimitives';
import { ProductCard } from '../components/common/ProductCard';
import { ProductImage } from '../components/common/ProductImage';
import type { CategoryName, Product } from '../types';

const CATEGORY_CARDS: Array<{
  name: CategoryName;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { name: 'Mobiles', icon: Smartphone },
  { name: 'Electronics', icon: Headphones },
  { name: 'Fashion', icon: Shirt },
  { name: 'Home & Living', icon: Lamp },
  { name: 'Beauty', icon: Sparkles },
  { name: 'Groceries', icon: ShoppingBasket },
];

const MARKETPLACE_GUARANTEES = [
  { icon: BadgeCheck, title: '100% Authentic Brands', subtitle: 'Curated official stock' },
  { icon: Truck, title: 'Express Nationwide Delivery', subtitle: 'Free above Rs 2,000' },
  { icon: ShieldCheck, title: 'Cash on Delivery & Card', subtitle: 'Verified secure checkout' },
  { icon: RotateCcw, title: '7-Day Easy Returns', subtitle: 'Hassle-free replacement' },
];

export function HomePage() {
  const cachedFeatured = getCachedApiData<{ trending: Product[]; dealProduct: Product | null }>('/products/featured');
  const cachedConfig = getCachedApiData<{ dealEndTime: string }>('/store/config');

  const [trending, setTrending] = useState<Product[]>(cachedFeatured?.trending || []);
  const [dealProduct, setDealProduct] = useState<Product | null>(cachedFeatured?.dealProduct || null);
  const [dealEndTime, setDealEndTime] = useState<string>(
    cachedConfig?.dealEndTime || new Date(Date.now() + (8 * 3600 + 23 * 60 + 45) * 1000).toISOString()
  );
  const [loading, setLoading] = useState(!cachedFeatured);

  useEffect(() => {
    let active = true;
    async function loadHome() {
      try {
        const [feat, cfg] = await Promise.all([
          apiGetCached<{ trending: Product[]; dealProduct: Product | null }>('/products/featured', 60000),
          apiGetCached<{ dealEndTime: string }>('/store/config', 60000),
        ]);
        if (!active) return;
        preloadImages([
          ...feat.trending.map((p) => p.images?.[0]),
          feat.dealProduct?.images?.[0],
        ]);
        setTrending(feat.trending);
        setDealProduct(feat.dealProduct);
        if (cfg.dealEndTime) setDealEndTime(cfg.dealEndTime);
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-4 sm:pt-6 space-y-8 sm:space-y-10">
      {/* 1. Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bloop-gradient text-white p-6 sm:p-9 lg:px-12 lg:py-10 shadow-[0_18px_40px_rgba(30,107,255,0.22)] bloop-reveal">
        {/* Soft floating ambient shapes */}
        <div
          className="pointer-events-none absolute -right-14 -top-14 w-72 h-72 rounded-full bg-white/10 bloop-float-slow"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute right-28 bottom-4 w-28 h-28 rounded-full bg-white/10 bloop-float-slow-alt"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute left-[48%] top-8 w-8 h-8 rounded-full bg-white/15 bloop-float-slow"
          aria-hidden="true"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/90 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>Winter Flagship Drop</span>
            </p>
            <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-[46px] leading-[1.1] tracking-tight text-balance">
              Winter Sale is Live
            </h1>
            <p className="text-base sm:text-xl font-medium text-white/95">
              Up to 50% OFF on Electronics, Fashion &amp; Everyday Essentials
            </p>
            <p className="text-xs sm:text-sm text-white/85">
              Bloop Karo, Shop Karo — Express Dispatch · Cash on Delivery · Easy 7-Day Returns
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                to="/shop"
                className="bloop-cta-sheen bloop-btn-press h-11 px-7 rounded-xl bg-white text-[#1E6BFF] font-semibold text-sm inline-flex items-center justify-center hover:bg-slate-50 hover:-translate-y-0.5 shadow-sm whitespace-nowrap"
              >
                Shop Now
              </Link>
              <Link
                to="/shop?onSale=true"
                className="bloop-btn-press h-11 px-6 rounded-xl border-2 border-white/85 text-white font-semibold text-sm inline-flex items-center justify-center hover:bg-white/12 hover:-translate-y-0.5 whitespace-nowrap"
              >
                Explore Deals
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Link
              to="/shop?category=Electronics"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
              className="group relative block rounded-2xl overflow-hidden bg-white/15 backdrop-blur-xs p-2 border border-white/25 shadow-2xl max-w-lg mx-auto lg:ml-auto transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 select-none bloop-img-protected"
            >
              <div className="relative overflow-hidden rounded-xl">
                <img
                  src="/hero-showcase.webp"
                  alt="Curated flagship smartphone, matte wireless headphones, smartwatch, and earbuds"
                  referrerPolicy="no-referrer"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  draggable={false}
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                  className="w-full aspect-[4/3] object-cover rounded-xl transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] pointer-events-none select-none"
                />
                <div
                  aria-hidden="true"
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                  className="absolute inset-0 z-[1] select-none"
                />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Value Proposition Trust Strip */}
      <section aria-label="Marketplace guarantees" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {MARKETPLACE_GUARANTEES.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              style={{ '--stagger-index': idx } as React.CSSProperties}
              className="group bg-[#F8FAFC] hover:bg-white border border-[#E5E9F0] hover:border-[#1E6BFF]/30 rounded-2xl px-4 py-3.5 flex items-center gap-3 bloop-card-shadow bloop-stagger-card hover:-translate-y-0.5"
            >
              <div className="w-9 h-9 rounded-xl bg-[#EBF3FF] group-hover:bg-[#1E6BFF] text-[#1E6BFF] group-hover:text-white flex items-center justify-center shrink-0 transition-colors duration-200">
                <Icon className="w-4 h-4 transition-transform duration-200 group-hover:scale-110" />
              </div>
              <div className="min-w-0">
                <p className="font-display font-semibold text-xs sm:text-[13px] text-[#0A1A3A] truncate">
                  {item.title}
                </p>
                <p className="text-[11px] sm:text-xs text-slate-500 truncate">{item.subtitle}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* 2. Shop by Category (6 unique tiles, horizontal scroll on mobile) */}
      <RevealSection>
        <section aria-labelledby="shop-by-category-heading">
          <div className="flex items-center justify-between mb-4">
            <h2 id="shop-by-category-heading" className="font-display font-semibold text-[22px] sm:text-[28px] text-[#0A1A3A]">
              Shop by Category
            </h2>
            <Link to="/shop" className="text-sm font-semibold text-[#1E6BFF] hover:underline whitespace-nowrap">
              View All
            </Link>
          </div>

          <div className="flex sm:grid sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-1">
            {CATEGORY_CARDS.map((cat, idx) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.name}
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  style={{ '--stagger-index': idx } as React.CSSProperties}
                  className="group min-w-[116px] sm:min-w-0 bg-white rounded-2xl border border-[#E5E9F0] hover:border-[#1E6BFF] p-4 flex flex-col items-center justify-center gap-2.5 bloop-card-shadow bloop-stagger-card hover:-translate-y-1 active:scale-[0.97] shrink-0"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#EBF3FF] group-hover:bg-[#1E6BFF] text-[#1E6BFF] group-hover:text-white flex items-center justify-center transition-colors duration-200">
                    <Icon className="w-6 h-6 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3" />
                  </div>
                  <span className="font-sans font-semibold text-[13px] sm:text-sm text-[#0A1A3A] text-center whitespace-nowrap">
                    {cat.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </RevealSection>

      {/* 3. Trending Products (4-column desktop, 2-column mobile) */}
      <RevealSection>
        <section aria-labelledby="trending-products-heading">
          <div className="flex items-center justify-between mb-4">
            <h2 id="trending-products-heading" className="font-display font-semibold text-[22px] sm:text-[28px] text-[#0A1A3A]">
              Trending Products
            </h2>
            <Link to="/shop?sort=trending" className="text-sm font-semibold text-[#1E6BFF] hover:underline whitespace-nowrap">
              See All
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : trending.map((product, idx) => (
                  <ProductCard key={product.id} product={product} priority={idx < 4} index={idx} />
                ))}
          </div>
        </section>
      </RevealSection>

      {/* 4. Deal of the Day Strip */}
      <RevealSection>
        <section
          aria-labelledby="deal-of-day-heading"
          className="relative overflow-hidden rounded-3xl bg-[#E9F2FF] border border-[#D4E5FF] p-5 sm:p-7 bloop-card-shadow"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-4 space-y-2">
              <h2 id="deal-of-day-heading" className="font-display font-bold text-xl sm:text-2xl text-[#0A1A3A]">
                Deal of the Day
              </h2>
              <div className="flex items-center gap-2.5 text-sm text-[#0A1A3A]">
                <Truck className="w-5 h-5 text-[#1E6BFF] shrink-0" />
                <span className="font-medium">Free delivery on orders above Rs 2,000</span>
              </div>
            </div>

            <div className="md:col-span-5 flex flex-col items-start md:items-center text-left md:text-center space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base font-semibold text-[#0A1A3A]">
                <span>Hurry! Sale ends in</span>
                <CountdownTimer targetIso={dealEndTime} />
              </div>
              <p className="text-sm font-medium text-[#0A1A3A]/85">
                Extra 10% OFF on all accessories
              </p>
              <Link
                to={dealProduct ? `/product/${dealProduct.slug}` : '/shop?onSale=true'}
                className="bloop-btn-press h-11 px-6 rounded-xl bg-[#1E6BFF] hover:bg-[#1659DB] hover:-translate-y-0.5 text-white font-semibold text-sm inline-flex items-center justify-center shadow-sm"
              >
                Grab Deal Now
              </Link>
            </div>

            <div className="md:col-span-3 flex justify-center md:justify-end">
              <Link
                to={dealProduct ? `/product/${dealProduct.slug}` : '/shop?onSale=true'}
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
                className="group block w-full max-w-[220px] aspect-[4/3] rounded-xl overflow-hidden bg-white p-2 border border-[#D4E5FF] hover:shadow-lg hover:-translate-y-1 transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] select-none"
              >
                <ProductImage
                  src={dealProduct?.images?.[0] || '/product-images/anker-30w-nano-gan-charger-kit.webp'}
                  alt={dealProduct?.name || 'Anker 30W Nano 3 GaN USB-C Fast Charger Kit'}
                  category={dealProduct?.category || 'Mobiles'}
                  priority
                  className="object-contain rounded-lg transition-transform duration-300 group-hover:scale-105"
                />
              </Link>
            </div>
          </div>
        </section>
      </RevealSection>
    </div>
  );
}
