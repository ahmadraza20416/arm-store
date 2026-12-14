import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  X,
  ShoppingBag,
  Trash2,
  Bookmark,
  CheckCircle2,
  Truck,
  ArrowRight,
  Minus,
  Plus,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FALLBACK_PRODUCT_SVG } from '../lib/format';
import { PrimeBadge } from './Logo';

export function CartDrawer() {
  const navigate = useNavigate();
  const {
    user,
    cart,
    cartDrawerOpen,
    setCartDrawerOpen,
    formatPrice,
    updateCartItem,
    removeCartItem,
  } = useStore();

  useEffect(() => {
    if (!cartDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartDrawerOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [cartDrawerOpen, setCartDrawerOpen]);

  if (!cartDrawerOpen) return null;

  const { activeItems, summary } = cart;
  const isPrimeUser = Boolean(user?.is_prime);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag Quick Drawer"
    >
      <div
        className="fixed inset-0 bg-zinc-950/45 backdrop-blur-xs"
        onClick={() => setCartDrawerOpen(false)}
      />

      <div className="relative w-full max-w-md bg-[#F7F6F2] dark:bg-[#121216] h-full shadow-2xl border-l border-[#E6E3DC] dark:border-zinc-800 flex flex-col z-10">
        {/* Drawer Header */}
        <div className="px-5 py-4 liquid-glass border-b border-[#E6E3DC] dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#141413] dark:bg-zinc-100 text-amber-400 dark:text-zinc-950 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-editorial font-semibold text-lg text-[#141413] dark:text-white leading-tight">
                Your Bag
              </h2>
              <p className="font-mono-num text-[11px] text-[#6B6860] dark:text-zinc-400">
                {summary.totalCartQuantity} {summary.totalCartQuantity === 1 ? 'item' : 'items'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close bag drawer"
            className="w-8 h-8 rounded-full hover:bg-[#E6E3DC]/60 dark:hover:bg-zinc-800 flex items-center justify-center text-[#141413] dark:text-zinc-200 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Free Shipping / ARM+ Prime Banner */}
        <div className="px-5 pt-3.5">
          {isPrimeUser || summary.amountToFreeShipping === 0 ? (
            <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>
                {isPrimeUser
                  ? 'ARM+ Prime Overnight Delivery unlocked'
                  : 'Your order qualifies for FREE Shipping'}
              </span>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-[#FEF9EC] dark:bg-amber-500/10 border border-[#F3E1B0] dark:border-amber-500/30 text-xs space-y-1.5">
              <div className="flex items-center gap-2 font-semibold text-[#141413] dark:text-white">
                <Truck className="w-4 h-4 text-[#A16207] dark:text-amber-400 shrink-0" aria-hidden="true" />
                <span>
                  Add <strong className="font-mono-num">{formatPrice(summary.amountToFreeShipping)}</strong> for FREE shipping
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-[#A16207] rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, Math.round((summary.subtotal / summary.freeShippingThreshold) * 100))}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Active Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {activeItems.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-white dark:bg-zinc-900 border border-[#E6E3DC] dark:border-zinc-800 flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
              </div>
              <p className="font-editorial font-semibold text-lg text-[#141413] dark:text-white">
                Your bag is currently empty
              </p>
              <p className="text-xs text-[#6B6860] dark:text-zinc-400 max-w-xs mx-auto">
                Explore today&apos;s Flash Drops and flagship studio hardware to start building your setup.
              </p>
              <Link
                to="/catalog"
                onClick={() => setCartDrawerOpen(false)}
                className="inline-block px-5 py-2 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-heading font-semibold text-xs transition-colors"
              >
                Browse Catalog
              </Link>
            </div>
          ) : (
            activeItems.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-[#E6E3DC] dark:border-zinc-800 flex gap-3"
              >
                <Link
                  to={`/product/${item.slug}`}
                  onClick={() => setCartDrawerOpen(false)}
                  className="shrink-0"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                    }}
                    className="w-18 h-18 rounded-xl object-cover bg-[#F0EEE9] dark:bg-zinc-800"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-1">
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={() => setCartDrawerOpen(false)}
                    className="block font-display font-semibold text-xs text-[#141413] dark:text-white hover:text-[#A16207] dark:hover:text-amber-400 line-clamp-2"
                  >
                    {item.title}
                  </Link>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono-num font-bold text-sm text-[#141413] dark:text-white">
                      {formatPrice(item.effective_unit_price)}
                    </span>
                    {item.is_prime && <PrimeBadge compact />}
                  </div>

                  {item.selected_variant && (
                    <p className="text-[11px] text-[#6B6860] dark:text-zinc-400 truncate">
                      {item.selected_variant}
                    </p>
                  )}

                  <div className="pt-1.5 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-800">
                      <button
                        type="button"
                        onClick={() => updateCartItem(item.id, { quantity: item.quantity - 1 })}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white dark:hover:bg-zinc-700 text-[#141413] dark:text-zinc-200 transition-colors"
                      >
                        <Minus className="w-3 h-3" aria-hidden="true" />
                      </button>
                      <span className="w-6 text-center font-mono-num font-bold text-xs text-[#141413] dark:text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartItem(item.id, { quantity: item.quantity + 1 })}
                        aria-label="Increase quantity"
                        className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white dark:hover:bg-zinc-700 text-[#141413] dark:text-zinc-200 transition-colors"
                      >
                        <Plus className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateCartItem(item.id, { saved_for_later: true })}
                        aria-label={`Save ${item.title} for later`}
                        title="Save for later"
                        className="p-1.5 rounded-full text-[#A16207] dark:text-amber-400 hover:bg-[#FEF9EC] dark:hover:bg-amber-500/15 transition-colors"
                      >
                        <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.id)}
                        aria-label={`Remove ${item.title}`}
                        title="Delete"
                        className="p-1.5 rounded-full text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer Summary & CTAs */}
        <div className="p-5 border-t border-[#E6E3DC] dark:border-zinc-800 bg-white dark:bg-[#121216] space-y-3">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-[#6B6860] dark:text-zinc-400">
              Subtotal ({summary.selectedItemCount} selected)
            </span>
            <span className="font-mono-num font-bold text-xl text-[#141413] dark:text-white">
              {formatPrice(summary.subtotal)}
            </span>
          </div>

          {summary.subscriptionSavings > 0 && (
            <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
              Includes {formatPrice(summary.subscriptionSavings)} Subscribe &amp; Save discount
            </p>
          )}

          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              disabled={summary.selectedItemCount === 0}
              onClick={() => {
                sessionStorage.removeItem('arm_direct_buy');
                setCartDrawerOpen(false);
                navigate('/checkout');
              }}
              className="w-full min-h-[44px] py-2.5 px-5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 disabled:opacity-40 text-white font-display font-bold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <Link
              to="/cart"
              onClick={() => setCartDrawerOpen(false)}
              className="w-full py-2.5 px-5 rounded-full border border-[#E6E3DC] dark:border-zinc-700 hover:border-[#A16207] text-[#141413] dark:text-white font-display font-semibold text-xs text-center transition-colors"
            >
              View Full Bag
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
