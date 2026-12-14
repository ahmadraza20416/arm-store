import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Scale } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { StarRating } from './StarRating';
import { FALLBACK_PRODUCT_SVG } from '../lib/format';

export function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const {
    formatPrice,
    addToCart,
    wishlistIds,
    toggleWishlist,
    compareList,
    toggleCompare,
  } = useStore();

  const isWishlisted = wishlistIds.has(product.id);
  const isCompared = compareList.some((p) => p.id === product.id);

  // UI/UX Pro Max Editorial Badge Discipline: at most ONE subtle floating pill
  const singleBadge = product.is_deal
    ? { label: `-${product.discount_percent}%`, tone: 'bg-[#141413] text-amber-300 border border-[#292826]' }
    : product.is_best_seller
    ? { label: 'Best Seller', tone: 'liquid-glass-card text-[#141413] dark:text-zinc-100 border border-[#E6E3DC] dark:border-zinc-700/80' }
    : product.is_arm_choice
    ? { label: "Editor's Pick", tone: 'bg-[#FEF9EC]/95 dark:bg-amber-500/20 text-[#A16207] dark:text-amber-300 border border-[#F3E1B0] dark:border-amber-500/30' }
    : null;

  return (
    <article className="group card-lift relative flex flex-col bg-white dark:bg-[#121216] rounded-2xl border border-[#E6E3DC] dark:border-zinc-800/90 p-4 sm:p-5 hover:shadow-[0_14px_34px_-14px_rgba(20,20,19,0.14)] hover:border-[#D4CEC2] dark:hover:border-zinc-700">
      {/* Studio Pedestal 4:3 Image Frame */}
      <div className="relative aspect-[4/3] rounded-xl bg-[#F0EEE9] dark:bg-[#1A1A20] overflow-hidden mb-4">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
            }}
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {singleBadge && (
          <span
            className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-semibold pointer-events-none ${singleBadge.tone}`}
          >
            {singleBadge.label}
          </span>
        )}

        {/* Hover-Revealed Liquid Glass Quick Actions */}
        <div
          className={`absolute top-2.5 right-2.5 flex flex-col gap-1.5 transition-opacity duration-200 ${
            isWishlisted || isCompared ? 'opacity-100' : 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100'
          }`}
        >
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
            className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${
              isWishlisted
                ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/70 dark:border-rose-800 dark:text-rose-400'
                : 'liquid-glass-card border-[#E6E3DC] dark:border-zinc-700 text-[#6B6860] dark:text-zinc-300 hover:text-rose-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-600' : ''}`} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => toggleCompare(product)}
            aria-label={isCompared ? 'Remove from Compare' : 'Compare Side-by-Side'}
            title="Compare product specs"
            className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${
              isCompared
                ? 'bg-[#A16207] border-[#A16207] text-white'
                : 'liquid-glass-card border-[#E6E3DC] dark:border-zinc-700 text-[#6B6860] dark:text-zinc-300 hover:text-[#A16207] dark:hover:text-amber-400'
            }`}
          >
            <Scale className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Editorial Atelier Card Body */}
      <div className="flex flex-col flex-1 gap-1.5">
        <p className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B6860] dark:text-zinc-400 truncate">
          {product.brand}
        </p>

        <Link
          to={`/product/${product.slug}`}
          className="font-display font-semibold text-[15px] leading-snug text-[#141413] dark:text-zinc-100 hover:text-[#A16207] dark:hover:text-amber-400 transition-colors line-clamp-2"
        >
          {product.title}
        </Link>

        {!compact && (
          <div className="pt-0.5">
            <StarRating rating={product.rating} count={product.review_count} size="sm" />
          </div>
        )}

        {/* Bottom Price + Add to Bag Row */}
        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="font-mono-num font-semibold text-lg text-[#141413] dark:text-white block leading-tight">
              {formatPrice(product.price)}
            </span>
            {product.original_price > product.price && (
              <span className="font-mono-num text-xs text-[#6B6860]/80 dark:text-zinc-500 line-through">
                {formatPrice(product.original_price)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart({ product, quantity: 1 })}
            className="shrink-0 min-h-[38px] px-4 py-2 rounded-full bg-[#141413] hover:bg-[#A16207] active:scale-[0.98] disabled:opacity-50 text-white dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 font-heading font-semibold text-xs transition-all duration-200"
          >
            {product.stock > 0 ? 'Add to Bag' : 'Sold Out'}
          </button>
        </div>
      </div>
    </article>
  );
}
