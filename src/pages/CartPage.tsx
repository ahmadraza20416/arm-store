import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Bookmark,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  Truck,
  Gift,
  Tag,
  Copy,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { apiFetch } from '../lib/api';
import { PrimeBadge } from '../components/Logo';
import { ProductCard } from '../components/ProductCard';
import { FALLBACK_PRODUCT_SVG } from '../lib/format';

export function CartPage() {
  const navigate = useNavigate();
  const {
    user,
    meta,
    cart,
    formatPrice,
    updateCartItem,
    removeCartItem,
    selectAllCart,
    notify,
  } = useStore();

  const { activeItems, savedItems, summary } = cart;
  const allSelected = activeItems.length > 0 && activeItems.every((i) => i.selected);
  const isPrimeUser = Boolean(user?.is_prime);

  const [isGift, setIsGift] = useState<boolean>(() => {
    try {
      const saved = sessionStorage.getItem('arm_gift_options');
      return saved ? Boolean(JSON.parse(saved).isGift) : false;
    } catch {
      return false;
    }
  });
  const [giftNote, setGiftNote] = useState<string>(() => {
    try {
      const saved = sessionStorage.getItem('arm_gift_options');
      return saved ? String(JSON.parse(saved).giftNote || '') : '';
    } catch {
      return '';
    }
  });
  const [recommended, setRecommended] = useState<Product[]>([]);

  useEffect(() => {
    try {
      sessionStorage.setItem('arm_gift_options', JSON.stringify({ isGift, giftNote }));
    } catch {
      // ignore
    }
  }, [isGift, giftNote]);

  useEffect(() => {
    apiFetch<{ products: Product[] }>('/api/products?sort=bestselling&limit=10')
      .then((res) => setRecommended(res.products))
      .catch(() => {});
  }, []);

  const activeIds = new Set(activeItems.map((i) => i.product_id));
  const pairWithBag = recommended.filter((p) => !activeIds.has(p.id)).slice(0, 4);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left: Active Shopping Bag */}
        <section className="lg:col-span-8 bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#E6E3DC] dark:border-zinc-800">
            <div>
              <h1 className="font-editorial font-semibold text-3xl text-[#141413] dark:text-white">Shopping Bag</h1>
              {activeItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => selectAllCart(!allSelected)}
                  className="text-xs font-semibold text-[#A16207] dark:text-amber-400 hover:underline mt-1"
                >
                  {allSelected ? 'Deselect all items' : 'Select all items'}
                </button>
              )}
            </div>
            <span className="text-xs font-semibold text-[#6B6860]/80 hidden sm:inline">Price</span>
          </div>

          {activeItems.length === 0 ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FEF9EC] dark:bg-amber-500/15 flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
              </div>
              <h2 className="font-display font-bold text-xl text-[#141413] dark:text-white">Your ARM Bag is empty</h2>
              <p className="text-sm text-[#6B6860] dark:text-zinc-400 max-w-md mx-auto">
                Check your Saved for Later items below, or explore today&apos;s Flash Drops and ARM&apos;s Choice picks.
              </p>
              <div className="flex justify-center gap-3 pt-2 flex-wrap">
                <Link
                  to="/catalog?dealsOnly=true"
                  className="px-5 py-2.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-sm transition-colors"
                >
                  Shop Today&apos;s Drops
                </Link>
                <Link
                  to="/catalog"
                  className="px-5 py-2.5 rounded-full bg-[#F0EEE9] dark:bg-zinc-800 hover:bg-[#E6E3DC] dark:hover:bg-zinc-700 text-[#141413] dark:text-white font-display font-bold text-sm transition-colors"
                >
                  Browse All Departments
                </Link>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#E6E3DC]/70 dark:divide-zinc-800">
              {activeItems.map((item) => (
                <div key={item.id} className="py-5 flex flex-col sm:flex-row gap-4">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={item.selected}
                      onChange={(e) => updateCartItem(item.id, { selected: e.target.checked })}
                      aria-label={`Select ${item.title} for checkout`}
                      className="mt-2 w-4 h-4 rounded accent-[#A16207] shrink-0"
                    />
                    <Link to={`/product/${item.slug}`} className="shrink-0">
                      <img
                        src={item.image}
                        alt={item.title}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                        }}
                        className="w-28 h-28 rounded-2xl object-cover bg-[#F0EEE9] dark:bg-zinc-900 border border-[#E6E3DC] dark:border-zinc-800"
                      />
                    </Link>
                  </div>

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        className="font-display font-bold text-sm sm:text-base text-[#141413] dark:text-white hover:text-[#A16207] dark:hover:text-amber-400 line-clamp-2 transition-colors"
                      >
                        {item.title}
                      </Link>
                      <div className="sm:text-right shrink-0">
                        <p className="font-display font-bold text-lg text-[#141413] dark:text-white tabular-nums">
                          {formatPrice(item.effective_unit_price)}
                        </p>
                        {item.is_subscription && (
                          <span className="inline-block px-2 py-0.5 rounded-full bg-[#FEF9EC] dark:bg-amber-500/20 text-[#A16207] dark:text-amber-300 text-[10px] font-bold">
                            Subscribe &amp; Save -10%
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">In Stock</span>
                      {item.is_prime && <PrimeBadge compact />}
                      <span className="text-[#6B6860] dark:text-zinc-400">Sold by {item.seller_name}</span>
                    </div>

                    {item.selected_variant && (
                      <p className="text-xs text-[#6B6860] dark:text-zinc-400">
                        Configuration: <strong>{item.selected_variant}</strong>
                      </p>
                    )}

                    {/* Inline Subscribe & Save Upgrade */}
                    {item.subscribe_save_eligible && (
                      <label className="inline-flex items-center gap-2 text-xs text-[#A16207] dark:text-amber-400 font-semibold pt-0.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.is_subscription}
                          onChange={(e) =>
                            updateCartItem(item.id, { is_subscription: e.target.checked })
                          }
                          className="accent-[#A16207]"
                        />
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          Subscribe &amp; Save 10% ({item.subscription_interval})
                        </span>
                      </label>
                    )}

                    {/* Quantity Stepper + Save for Later + Remove */}
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <div className="inline-flex items-center rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateCartItem(item.id, { quantity: item.quantity - 1 })}
                          aria-label="Decrease quantity"
                          className="px-3 py-1 font-bold text-sm hover:bg-[#E6E3DC] dark:hover:bg-zinc-800 transition-colors"
                        >
                          {item.quantity === 1 ? (
                            <Trash2 className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />
                          ) : (
                            '−'
                          )}
                        </button>
                        <span className="px-3 py-1 font-display font-bold text-xs text-[#141413] dark:text-white tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartItem(item.id, { quantity: item.quantity + 1 })}
                          aria-label="Increase quantity"
                          className="px-3 py-1 font-bold text-sm hover:bg-[#E6E3DC] dark:hover:bg-zinc-800 transition-colors"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => updateCartItem(item.id, { saved_for_later: true })}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#A16207] dark:text-amber-400 hover:underline"
                      >
                        <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Save for later</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => removeCartItem(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeItems.length > 0 && (
            <div className="pt-4 border-t border-[#E6E3DC] dark:border-zinc-800 text-right font-display text-lg text-[#141413] dark:text-white">
              Subtotal ({summary.selectedItemCount} items):{' '}
              <strong className="font-bold tabular-nums">{formatPrice(summary.subtotal)}</strong>
            </div>
          )}
        </section>

        {/* Right: Sticky Checkout Summary Box */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-4 lg:sticky lg:top-28 shadow-xs">
          {/* Free Shipping Progress Meter */}
          {isPrimeUser || summary.amountToFreeShipping === 0 ? (
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <strong>Your order qualifies for FREE Shipping!</strong>
                <p className="text-[11px] opacity-90 mt-0.5">
                  {isPrimeUser
                    ? 'ARM Prime Overnight Delivery automatically unlocked.'
                    : 'Choose Standard FREE Shipping or upgrade to ARM Prime at checkout.'}
                </p>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-[#FEF9EC] dark:bg-amber-500/10 border border-[#F3E1B0] dark:border-amber-500/30 text-xs space-y-2">
              <div className="flex items-center gap-2 font-semibold text-[#141413] dark:text-white">
                <Truck className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                <span>
                  Add <strong>{formatPrice(summary.amountToFreeShipping)}</strong> more for FREE shipping
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-white dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-[#A16207] rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, Math.round((summary.subtotal / summary.freeShippingThreshold) * 100))}%`,
                  }}
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <p className="text-base text-[#141413]/85 dark:text-zinc-300">
              Subtotal ({summary.selectedItemCount} items):{' '}
              <strong className="font-display font-bold text-2xl text-[#141413] dark:text-white tabular-nums">
                {formatPrice(summary.subtotal)}
              </strong>
            </p>
            {summary.subscriptionSavings > 0 && (
              <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                Includes {formatPrice(summary.subscriptionSavings)} Subscribe &amp; Save discount
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={summary.selectedItemCount === 0}
            onClick={() => {
              sessionStorage.removeItem('arm_direct_buy');
              navigate('/checkout');
            }}
            className="w-full min-h-[46px] py-3 px-5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 disabled:opacity-40 text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-all"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="pt-2 border-t border-[#E6E3DC]/70 dark:border-zinc-800 space-y-3">
            {/* Gift Order & Personalized Note */}
            <div className="p-3.5 rounded-2xl bg-[#F7F6F2] dark:bg-zinc-900/70 border border-[#E6E3DC] dark:border-zinc-800 space-y-2.5 text-xs">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isGift}
                  onChange={(e) => setIsGift(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-[#A16207] shrink-0"
                />
                <div className="space-y-0.5">
                  <span className="font-display font-semibold text-[#141413] dark:text-white inline-flex items-center gap-1.5">
                    <Gift className="w-3.5 h-3.5 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                    <span>This order contains a gift</span>
                  </span>
                  <p className="text-[11px] text-[#6B6860] dark:text-zinc-400">
                    {isPrimeUser
                      ? 'Complimentary Atelier gift wrap & receipt-free packing included with ARM+ Prime.'
                      : 'Prices hidden on packing slip; gift receipt included at checkout.'}
                  </p>
                </div>
              </label>

              {isGift && (
                <div>
                  <label htmlFor="gift-note-input" className="block text-[11px] font-semibold text-[#6B6860] dark:text-zinc-400 mb-1">
                    Personalized Gift Note (Optional)
                  </label>
                  <textarea
                    id="gift-note-input"
                    rows={2}
                    maxLength={160}
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder="Write a personal note for the recipient..."
                    className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-white dark:bg-[#121216] text-xs text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
                  />
                </div>
              )}
            </div>

            {/* Copyable Active Store Vouchers */}
            {meta?.coupons && meta.coupons.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-mono-num uppercase tracking-wider font-semibold text-[#6B6860] dark:text-zinc-400 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                  <span>Tap to Copy Active Vouchers</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {meta.coupons.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(c.code).catch(() => {});
                        notify(`Copied promo code ${c.code} (${c.description})`);
                      }}
                      title={c.description}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF9EC] dark:bg-amber-500/15 border border-[#F3E1B0] dark:border-amber-500/30 hover:border-[#A16207] font-mono-num text-[11px] font-bold text-[#A16207] dark:text-amber-300 transition-colors"
                    >
                      <span>{c.code}</span>
                      <Copy className="w-3 h-3" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-[#6B6860] dark:text-zinc-400 pt-1">
              <ShieldCheck className="w-4 h-4 text-[#A16207] dark:text-amber-400 shrink-0" aria-hidden="true" />
              <span>Apply copied promo codes &amp; ARM Wallet balance on the checkout screen.</span>
            </div>
          </div>
        </aside>
      </div>

      {/* SAVED FOR LATER SHELF */}
      {savedItems.length > 0 && (
        <section className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-4">
          <h2 className="font-display font-bold text-xl text-[#141413] dark:text-white">
            Saved for Later ({savedItems.length} {savedItems.length === 1 ? 'item' : 'items'})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {savedItems.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-[#E6E3DC] dark:border-zinc-800 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <Link to={`/product/${item.slug}`}>
                    <img
                      src={item.image}
                      alt={item.title}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                      }}
                      className="w-full aspect-square rounded-xl object-cover bg-[#F0EEE9] dark:bg-zinc-900"
                    />
                  </Link>
                  <Link
                    to={`/product/${item.slug}`}
                    className="block font-display font-bold text-sm text-[#141413] dark:text-white hover:text-[#A16207] dark:hover:text-amber-400 line-clamp-2"
                  >
                    {item.title}
                  </Link>
                  <p className="font-display font-bold text-lg text-[#141413] dark:text-white tabular-nums">
                    {formatPrice(item.base_price)}
                  </p>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => updateCartItem(item.id, { saved_for_later: false, selected: true })}
                    className="w-full py-2 px-3 rounded-full border border-[#A16207] text-[#A16207] dark:text-amber-400 hover:bg-[#A16207] hover:text-white dark:hover:bg-amber-400 dark:hover:text-zinc-950 font-display font-bold text-xs transition-colors"
                  >
                    Move to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => removeCartItem(item.id)}
                    className="w-full text-xs text-red-600 hover:underline font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      {/* PAIR WITH YOUR BAG RECOMMENDATIONS */}
      {pairWithBag.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A16207] dark:text-amber-400">
                Curated Additions
              </p>
              <h2 className="font-editorial font-semibold text-2xl text-[#141413] dark:text-white">
                Pair with Your Bag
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
            {pairWithBag.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
