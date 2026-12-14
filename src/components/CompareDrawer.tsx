import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, X, ShoppingBag, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { StarRating } from './StarRating';
import { PrimeBadge } from './Logo';
import { FALLBACK_PRODUCT_SVG } from '../lib/format';

export function CompareDrawer() {
  const {
    compareList,
    toggleCompare,
    clearCompare,
    isCompareModalOpen,
    setCompareModalOpen,
    formatPrice,
    addToCart,
  } = useStore();

  if (compareList.length === 0) return null;

  const allSpecKeys = Array.from(
    new Set(compareList.flatMap((p) => Object.keys(p.specs || {})))
  );

  return (
    <>
      {/* Floating Liquid Glass Compare Pill Tray */}
      <div className="fixed bottom-4 left-4 z-40 max-w-xl liquid-glass text-[#141413] dark:text-white rounded-full shadow-2xl border border-[#E6E3DC] dark:border-zinc-700 px-4 py-2 flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
          <span className="font-heading font-semibold text-xs">
            Compare ({compareList.length}/4)
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {compareList.map((p) => (
            <div key={p.id} className="relative group">
              <img
                src={p.image}
                alt={p.title}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                }}
                className="w-8 h-8 rounded-full object-cover border border-[#E6E3DC] dark:border-zinc-700"
              />
              <button
                type="button"
                onClick={() => toggleCompare(p)}
                aria-label={`Remove ${p.title} from compare`}
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#141413] text-white flex items-center justify-center"
              >
                <X className="w-2.5 h-2.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={() => setCompareModalOpen(true)}
            className="px-3.5 py-1.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-heading font-semibold text-xs transition-colors"
          >
            Compare Specs
          </button>
          <button
            type="button"
            onClick={clearCompare}
            className="text-xs text-[#6B6860] hover:text-[#141413] dark:text-zinc-400 dark:hover:text-white px-1.5 py-1"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Side-by-Side Comparison Matrix Modal */}
      {isCompareModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Side-by-side product comparison"
        >
          <div
            className="fixed inset-0 bg-zinc-950/55 backdrop-blur-xs"
            onClick={() => setCompareModalOpen(false)}
          />
          <div className="relative w-full max-w-6xl max-h-[90vh] bg-white dark:bg-[#121216] rounded-3xl shadow-2xl border border-[#E6E3DC] dark:border-zinc-800 flex flex-col overflow-hidden z-10">
            <div className="px-6 py-4 bg-[#F7F6F2] dark:bg-zinc-900 border-b border-[#E6E3DC] dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Scale className="w-5 h-5 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                <h2 className="font-display font-bold text-xl text-[#141413] dark:text-white">
                  Side-by-Side Technical Comparison ({compareList.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                aria-label="Close comparison matrix"
                className="w-9 h-9 rounded-full hover:bg-[#E6E3DC]/60 dark:hover:bg-zinc-800 flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4 sm:p-6">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E6E3DC] dark:border-zinc-800">
                    <th className="w-40 py-3 pr-4 text-xs font-heading font-semibold uppercase text-[#6B6860] align-top">
                      Product
                    </th>
                    {compareList.map((p) => (
                      <th key={p.id} className="py-3 px-3 align-top min-w-[190px]">
                        <div className="space-y-2">
                          <img
                            src={p.image}
                            alt={p.title}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                            }}
                            className="w-28 h-24 rounded-xl object-cover bg-[#F0EEE9] dark:bg-zinc-900"
                          />
                          <Link
                            to={`/product/${p.slug}`}
                            onClick={() => setCompareModalOpen(false)}
                            className="block font-heading font-semibold text-sm text-[#141413] dark:text-white hover:text-[#A16207] dark:hover:text-amber-400 line-clamp-2"
                          >
                            {p.title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => addToCart({ product: p, quantity: 1 })}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-heading font-semibold text-xs transition-colors"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Add to Bag</span>
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E3DC] dark:divide-zinc-800 text-xs sm:text-sm">
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#6B6860] dark:text-zinc-400">Price</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-3 font-mono-num font-bold text-base text-[#141413] dark:text-white">
                        {formatPrice(p.price)}
                        {p.discount_percent > 0 && (
                          <span className="ml-1.5 text-xs text-[#A16207] dark:text-amber-400 font-semibold">
                            (-{p.discount_percent}%)
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#6B6860] dark:text-zinc-400">Customer Rating</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-3">
                        <StarRating rating={p.rating} count={p.review_count} showValue />
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#6B6860] dark:text-zinc-400">Delivery &amp; Prime</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-3">
                        {p.is_prime ? (
                          <div className="flex items-center gap-1.5">
                            <PrimeBadge compact />
                            <span className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                              FREE Overnight
                            </span>
                          </div>
                        ) : (
                          <span>Standard Shipping</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#6B6860] dark:text-zinc-400">Sold By</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-3">
                        <span className="font-medium">{p.seller_name}</span>
                        {p.fulfilled_by_arm && (
                          <span className="block text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1 mt-0.5">
                            <Check className="w-3 h-3" aria-hidden="true" /> Fulfilled by ARM
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-medium text-[#6B6860] dark:text-zinc-400">Brand &amp; Category</td>
                    {compareList.map((p) => (
                      <td key={p.id} className="py-3 px-3">
                        <strong>{p.brand}</strong> • {p.subcategory}
                      </td>
                    ))}
                  </tr>
                  {allSpecKeys.map((specKey) => (
                    <tr key={specKey}>
                      <td className="py-3 pr-4 font-medium text-[#6B6860] dark:text-zinc-400">{specKey}</td>
                      {compareList.map((p) => (
                        <td key={p.id} className="py-3 px-3 text-[#6B6860] dark:text-zinc-300">
                          {p.specs?.[specKey] || '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
