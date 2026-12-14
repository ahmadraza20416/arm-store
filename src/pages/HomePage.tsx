import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ArrowRight,
  Tag,
  ShieldCheck,
  Zap,
  Sparkles,
  Laptop,
  Headphones,
  Home,
  Coffee,
  Gamepad2,
  Watch,
  Activity,
  BookOpen,
  History,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { apiFetch } from '../lib/api';
import { ProductCard } from '../components/ProductCard';
import { StarRating } from '../components/StarRating';
import { FALLBACK_PRODUCT_SVG } from '../lib/format';

const HERO_SLIDES = [
  {
    eyebrow: '2026 ARCHITECTURAL COLLECTION',
    title: 'Precision Studio & Everyday Tech',
    subtitle:
      'Curated hardware engineered for clarity, acoustic depth, and tactile permanence. Designed for creators, audiophiles, and modern workspaces.',
    ctaText: 'Shop New Arrivals',
    ctaLink: '/catalog?category=Computers+%26+Silicon',
    secondaryText: 'Explore Departments',
    secondaryLink: '/catalog',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1100&q=80',
    featuredSlug: 'arm-probook-x16-ultra',
    featuredEyebrow: 'FLAGSHIP WORKSTATION',
    featuredName: 'ARM ProBook X16 Ultra',
    featuredPrice: 1499,
    featuredRating: 4.9,
    featuredCount: 4,
  },
  {
    eyebrow: 'LIMITED ALLOCATION DROPS',
    title: 'Studio Acoustics & Home Espresso Craft',
    subtitle:
      'Save up to 30% on flagship noise-cancelling headphones, handheld OLED consoles, and dual-boiler espresso architecture.',
    ctaText: 'Shop Flash Drops',
    ctaLink: '/catalog?dealsOnly=true',
    secondaryText: 'Most Coveted',
    secondaryLink: '/catalog?bestSellers=true',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1100&q=80',
    featuredSlug: 'auralux-quietmax-anc-headphones',
    featuredEyebrow: 'STUDIO REFERENCE',
    featuredName: 'AuraLux QuietMax Pro ANC',
    featuredPrice: 249,
    featuredRating: 4.8,
    featuredCount: 4,
  },
  {
    eyebrow: 'OFFICIAL BRAND ALLOCATIONS',
    title: 'Original Flagships at Official Retail Prices',
    subtitle:
      'Shop authentic Apple M4, Sony Alpha & WH-1000XM5, Samsung Galaxy S25 Ultra, PlayStation 5, Dyson, and Breville editions.',
    ctaText: 'Shop Official Brands',
    ctaLink: '/catalog?brand=Apple,Samsung,Sony,Nintendo,Breville,Dyson',
    secondaryText: 'Explore All 53 Items',
    secondaryLink: '/catalog',
    image: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=1100&q=80',
    featuredSlug: 'apple-macbook-pro-14-m4-pro',
    featuredEyebrow: 'OFFICIAL RETAIL MSRP',
    featuredName: 'Apple MacBook Pro 14" M4 Pro',
    featuredPrice: 1999,
    featuredRating: 4.9,
    featuredCount: 4,
  },
];

const DEPT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'Computers & Silicon': Laptop,
  'Electronics & Audio': Headphones,
  'Smart Home': Home,
  'Home & Kitchen': Coffee,
  Gaming: Gamepad2,
  'Fashion & Gear': Watch,
  'Fitness & Wellness': Activity,
  'Books & Media': BookOpen,
};

export function HomePage() {
  const { user, meta, recentlyViewedIds, formatPrice, addToCart, loginDemo } = useStore();

  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [deals, setDeals] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [armChoices, setArmChoices] = useState<Product[]>([]);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState('04:18:36');

  useEffect(() => {
    if (paused) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;
    const id = setInterval(() => {
      setSlideIdx((i) => (i + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => clearInterval(id);
  }, [paused]);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      setCountdown(`${h}:${m}:${s}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      apiFetch<{ products: Product[] }>('/api/products?dealsOnly=true&limit=8'),
      apiFetch<{ products: Product[] }>('/api/products?bestSellers=true&limit=8'),
      apiFetch<{ products: Product[] }>('/api/products?armChoice=true&limit=8'),
    ])
      .then(([d, b, c]) => {
        setDeals(d.products);
        setBestSellers(b.products);
        setArmChoices(c.products);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (recentlyViewedIds.length === 0) {
      setRecentProducts([]);
      return;
    }
    apiFetch<{ products: Product[] }>(`/api/products?ids=${recentlyViewedIds.slice(0, 4).join(',')}`)
      .then((res) => setRecentProducts(res.products))
      .catch(() => {});
  }, [recentlyViewedIds]);

  const activeSlide = HERO_SLIDES[slideIdx];
  const featuredProduct =
    deals.find((p) => p.slug === activeSlide.featuredSlug) ||
    armChoices.find((p) => p.slug === activeSlide.featuredSlug) ||
    deals[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-14">
      {/* 1. EDITORIAL ATELIER SPLIT HERO */}
      <section aria-label="Featured Showcase" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#121216] border border-[#E6E3DC] dark:border-zinc-800 font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B6860] dark:text-zinc-300 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[#A16207] dark:bg-amber-400" aria-hidden="true" />
            <span>{activeSlide.eyebrow}</span>
          </span>

          <h1 className="font-editorial font-semibold text-4xl sm:text-5xl lg:text-[52px] leading-[1.08] text-[#141413] dark:text-white">
            {activeSlide.title}
          </h1>

          <p className="text-[#6B6860] dark:text-zinc-300 text-base leading-relaxed max-w-lg">
            {activeSlide.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to={activeSlide.ctaLink}
              className="px-6 py-3 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-heading font-semibold text-sm transition-colors duration-200 shadow-xs"
            >
              {activeSlide.ctaText}
            </Link>
            <Link
              to={activeSlide.secondaryLink}
              className="px-6 py-3 rounded-full bg-white dark:bg-[#121216] border border-[#E6E3DC] dark:border-zinc-700 hover:border-[#A16207] text-[#141413] dark:text-white font-heading font-semibold text-sm transition-colors"
            >
              {activeSlide.secondaryText}
            </Link>
          </div>

          {/* Minimal Slide Controls */}
          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              aria-label="Previous slide"
              className="w-8 h-8 rounded-full bg-white dark:bg-[#121216] border border-[#E6E3DC] dark:border-zinc-700 hover:border-[#A16207] flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Play hero slideshow' : 'Pause hero slideshow'}
              className="w-8 h-8 rounded-full bg-white dark:bg-[#121216] border border-[#E6E3DC] dark:border-zinc-700 hover:border-[#A16207] flex items-center justify-center transition-colors"
            >
              {paused ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)}
              aria-label="Next slide"
              className="w-8 h-8 rounded-full bg-white dark:bg-[#121216] border border-[#E6E3DC] dark:border-zinc-700 hover:border-[#A16207] flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right Hero Studio Image + Liquid Glass Product Highlight */}
        <div className="lg:col-span-6">
          <div className="relative rounded-3xl overflow-hidden border border-[#E6E3DC] dark:border-zinc-800 bg-[#F0EEE9] dark:bg-[#1A1A20] aspect-[4/3] shadow-sm">
            <img
              src={activeSlide.image}
              alt={activeSlide.title}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
              }}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 right-4 left-4 sm:left-auto sm:w-80 p-4 rounded-2xl liquid-glass-card border border-white/60 dark:border-zinc-700/70 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A16207] dark:text-amber-400">
                    {activeSlide.featuredEyebrow}
                  </p>
                  <Link
                    to={`/product/${featuredProduct?.slug || activeSlide.featuredSlug}`}
                    className="font-display font-bold text-sm text-[#141413] dark:text-white hover:text-[#A16207] dark:hover:text-amber-400 transition-colors"
                  >
                    {activeSlide.featuredName}
                  </Link>
                </div>
                <span className="font-mono-num font-bold text-sm text-[#141413] dark:text-white">
                  {formatPrice(featuredProduct?.price ?? activeSlide.featuredPrice)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <StarRating rating={featuredProduct?.rating ?? activeSlide.featuredRating} count={featuredProduct?.review_count ?? activeSlide.featuredCount} size="xs" />
                {featuredProduct && (
                  <button
                    type="button"
                    onClick={() => addToCart({ product: featuredProduct, quantity: 1 })}
                    className="px-3.5 py-1.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-heading font-semibold text-xs transition-colors"
                  >
                    Quick Add
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ATELIER 3-PART ASYMMETRIC BENTO GRID */}
      <section aria-label="Curated Store Highlights" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Bento 1: Top Departments (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 flex flex-col justify-between">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-editorial font-semibold text-xl text-[#141413] dark:text-white">
              Top Departments
            </h2>
            <Link to="/catalog" className="text-xs font-medium text-[#6B6860] hover:text-[#A16207] dark:text-zinc-400 dark:hover:text-amber-400 transition-colors">
              {meta?.categories.length || 8} Curated Categories
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3">
            {(meta?.categories || []).slice(0, 4).map((cat) => {
              const Icon = DEPT_ICONS[cat.category] || Laptop;
              return (
                <Link
                  key={cat.category}
                  to={`/catalog?category=${encodeURIComponent(cat.category)}`}
                  className="p-3.5 rounded-2xl bg-[#F7F6F2] dark:bg-[#1A1A20] border border-[#E6E3DC]/90 dark:border-zinc-800 hover:border-[#A16207] transition-colors flex flex-col gap-1.5 group"
                >
                  <Icon className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                  <span className="font-heading font-semibold text-xs text-[#141413] dark:text-white group-hover:text-[#A16207] dark:group-hover:text-amber-300 truncate transition-colors">
                    {cat.category}
                  </span>
                  <span className="font-mono-num text-[11px] text-[#6B6860] dark:text-zinc-400">
                    {cat.count} items
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Bento 2: Signature Deep Obsidian Studio Flash Drops Card (4 cols) */}
        <div className="lg:col-span-4 bento-obsidian text-white rounded-3xl border border-zinc-800 p-6 flex flex-col justify-between shadow-sm">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 font-mono-num text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" aria-hidden="true" />
              <span>Live Flash Drops</span>
            </span>
            <h2 className="font-editorial font-semibold text-2xl text-white leading-snug">
              Up to 35% Off Select Studio Gear
            </h2>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Limited-run acoustic monitors, workstations, handheld consoles, and precision peripherals.
            </p>
          </div>

          <div className="pt-6 flex items-end justify-between gap-4">
            <div>
              <span className="block font-mono-num text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                Ends In
              </span>
              <span className="font-mono-num font-bold text-2xl text-amber-300">{countdown}</span>
            </div>
            <Link
              to="/catalog?dealsOnly=true"
              className="px-4 py-2 rounded-full bg-white text-[#141413] hover:bg-amber-300 font-heading font-semibold text-xs transition-colors"
            >
              View Drops &rarr;
            </Link>
          </div>
        </div>

        {/* Bento 3: Member Hub / Quick Demo Card (3 cols) */}
        <div className="lg:col-span-3 bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 flex flex-col justify-between">
          {user ? (
            <>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[#6B6860] dark:text-zinc-400">
                    Member Hub
                  </span>
                  <ShieldCheck className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                </div>
                <h2 className="font-editorial font-semibold text-xl text-[#141413] dark:text-white">
                  {user.name.split(' ')[0]}&apos;s Workspace
                </h2>
                <p className="text-xs text-[#6B6860] dark:text-zinc-400">
                  ARM Wallet:{' '}
                  <strong className="font-mono-num text-[#141413] dark:text-white">
                    {formatPrice(user.wallet_balance)}
                  </strong>
                </p>
                <div className="space-y-1.5 pt-1 text-xs">
                  <Link to="/orders" className="block text-[#A16207] dark:text-amber-400 font-medium hover:underline">
                    &bull; Track Orders &amp; Tax Invoices
                  </Link>
                  <Link to="/account?tab=subscriptions" className="block text-[#6B6860] dark:text-zinc-300 hover:text-[#A16207]">
                    &bull; Manage Auto-Refill Deliveries
                  </Link>
                  <Link to="/seller-central" className="block text-[#6B6860] dark:text-zinc-300 hover:text-[#A16207]">
                    &bull; Open Seller Central
                  </Link>
                </div>
              </div>
              <Link
                to="/account?tab=prime"
                className="mt-5 block w-full py-2.5 px-4 rounded-full border border-[#E6E3DC] dark:border-zinc-700 hover:border-[#A16207] text-center font-heading font-semibold text-xs transition-colors"
              >
                Manage ARM+ Prime
              </Link>
            </>
          ) : (
            <>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[#6B6860] dark:text-zinc-400">
                    Member Hub
                  </span>
                  <ShieldCheck className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                </div>
                <h2 className="font-editorial font-semibold text-xl text-[#141413] dark:text-white">
                  ARM+ Prime
                </h2>
                <ul className="space-y-2 text-xs text-[#6B6860] dark:text-zinc-300">
                  <li className="flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                    <span>Free express 1-day delivery</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                    <span>Early Flash Drop access</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2 pt-4">
                <button
                  type="button"
                  onClick={() => loginDemo('shopper')}
                  className="w-full py-2.5 px-4 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-heading font-semibold text-xs transition-colors"
                >
                  1-Click Demo: Prime Shopper
                </button>
                <button
                  type="button"
                  onClick={() => loginDemo('admin')}
                  className="w-full py-2 px-4 rounded-full border border-[#E6E3DC] dark:border-zinc-700 hover:border-[#A16207] text-[#141413] dark:text-zinc-200 font-heading font-semibold text-xs transition-colors"
                >
                  1-Click Demo: Seller Admin
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* 3. ACTIVE STORE VOUCHERS STRIP */}
      {meta?.coupons && meta.coupons.length > 0 && (
        <section
          aria-label="Active Store Vouchers"
          className="rounded-3xl bg-white dark:bg-[#121216] border border-[#E6E3DC] dark:border-zinc-800 px-5 py-4 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 text-xs font-heading font-semibold text-[#141413] dark:text-white">
            <Tag className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
            <span>Active Store Vouchers</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {meta.coupons.map((c) => (
              <div
                key={c.code}
                className="px-3.5 py-1.5 rounded-full bg-[#F7F6F2] dark:bg-[#1A1A20] border border-dashed border-[#D4CEC2] dark:border-zinc-700 text-xs flex items-center gap-2"
              >
                <span className="font-mono-num font-bold text-[#A16207] dark:text-amber-400">
                  {c.code}
                </span>
                <span className="text-[#6B6860] dark:text-zinc-300">{c.description}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. TODAY'S FLASH DROPS */}
      <section aria-labelledby="deals-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A16207] dark:text-amber-400">
              Limited Time
            </p>
            <h2 id="deals-heading" className="font-editorial font-semibold text-2xl sm:text-3xl text-[#141413] dark:text-white">
              Today&apos;s Flash Drops
            </h2>
          </div>
          <Link
            to="/catalog?dealsOnly=true"
            className="text-xs font-heading font-semibold text-[#A16207] dark:text-amber-400 hover:underline inline-flex items-center gap-1"
          >
            <span>View all drops</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-88 rounded-2xl bg-[#E6E3DC]/70 dark:bg-zinc-800 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {deals.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. EDITORS' PICKS (3-COLUMN SHOWCASE) */}
      <section aria-labelledby="choice-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B6860] dark:text-zinc-400">
              Curated Selection
            </p>
            <h2 id="choice-heading" className="font-editorial font-semibold text-2xl sm:text-3xl text-[#141413] dark:text-white">
              Editors&apos; Picks
            </h2>
          </div>
          <Link
            to="/catalog?armChoice=true"
            className="text-xs font-heading font-semibold text-[#A16207] dark:text-amber-400 hover:underline"
          >
            See all &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {armChoices.slice(0, 3).map((item) => (
            <article
              key={item.id}
              className="card-lift bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-5 flex flex-col justify-between hover:shadow-[0_14px_34px_-14px_rgba(20,20,19,0.14)]"
            >
              <div>
                <Link to={`/product/${item.slug}`} className="block aspect-[16/10] rounded-2xl bg-[#F0EEE9] dark:bg-[#1A1A20] overflow-hidden mb-4">
                  <img
                    src={item.image}
                    alt={item.title}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                    }}
                    className="w-full h-full object-cover hover:scale-103 transition-transform duration-500"
                  />
                </Link>
                <Link
                  to={`/product/${item.slug}`}
                  className="font-display font-semibold text-base text-[#141413] dark:text-white hover:text-[#A16207] dark:hover:text-amber-400 line-clamp-1 transition-colors"
                >
                  {item.title.split('—')[0].trim()}
                </Link>
                <p className="text-xs text-[#6B6860] dark:text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
                  {item.subtitle || item.description}
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-[#E6E3DC]/80 dark:border-zinc-800 flex items-center justify-between">
                <span className="font-mono-num font-bold text-base text-[#141413] dark:text-white">
                  {formatPrice(item.price)}
                </span>
                <button
                  type="button"
                  onClick={() => addToCart({ product: item, quantity: 1 })}
                  className="px-4 py-1.5 rounded-full border border-[#E6E3DC] dark:border-zinc-700 hover:bg-[#141413] hover:text-white hover:border-[#141413] dark:hover:bg-amber-400 dark:hover:text-zinc-950 dark:hover:border-amber-400 font-heading font-semibold text-xs transition-colors"
                >
                  Quick Add
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. MOST COVETED BEST SELLERS */}
      <section aria-labelledby="bestsellers-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6B6860] dark:text-zinc-400">
              Proven Favorites
            </p>
            <h2 id="bestsellers-heading" className="font-editorial font-semibold text-2xl sm:text-3xl text-[#141413] dark:text-white">
              Most Coveted Best Sellers
            </h2>
          </div>
          <Link
            to="/catalog?bestSellers=true"
            className="text-xs font-heading font-semibold text-[#A16207] dark:text-amber-400 hover:underline"
          >
            Explore all &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 7. RECENTLY VIEWED */}
      {recentProducts.length > 0 && (
        <section
          aria-labelledby="history-heading"
          className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 id="history-heading" className="font-editorial font-semibold text-xl flex items-center gap-2 text-[#141413] dark:text-white">
              <History className="w-5 h-5 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
              <span>Recently Viewed</span>
            </h2>
            <span className="font-mono-num text-xs text-[#6B6860]">Your session history</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
            {recentProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
