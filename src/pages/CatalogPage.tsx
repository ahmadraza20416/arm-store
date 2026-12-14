import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown, RotateCcw, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';
import { apiFetch } from '../lib/api';
import { ProductCard } from '../components/ProductCard';

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { meta, formatPrice } = useStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Collapsible Accordion Sections (Stitch Filter Rail)
  const [openSections, setOpenSections] = useState({
    departments: true,
    price: true,
    rating: true,
    brands: true,
  });

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'All';
  const subcategory = searchParams.get('subcategory') || '';
  const selectedBrands = (searchParams.get('brand') || '').split(',').filter(Boolean);
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const primeOnly = searchParams.get('primeOnly') === 'true';
  const dealsOnly = searchParams.get('dealsOnly') === 'true';
  const bestSellers = searchParams.get('bestSellers') === 'true';
  const armChoice = searchParams.get('armChoice') === 'true';
  const subscribeSave = searchParams.get('subscribeSave') === 'true';
  const sort = searchParams.get('sort') || 'featured';

  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);

  useEffect(() => {
    setMinInput(minPrice);
    setMaxInput(maxPrice);
  }, [minPrice, maxPrice]);

  useEffect(() => {
    setLoading(true);
    apiFetch<{ products: Product[] }>(`/api/products?${searchParams.toString()}`)
      .then((res) => setProducts(res.products))
      .finally(() => setLoading(false));
  }, [searchParams]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || value === 'false') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const toggleBrand = (brand: string) => {
    const set = new Set(selectedBrands);
    if (set.has(brand)) set.delete(brand);
    else set.add(brand);
    updateParam('brand', Array.from(set).join(',') || null);
  };

  const clearAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const applyPriceBounds = (minVal: string, maxVal: string) => {
    const next = new URLSearchParams(searchParams);
    if (minVal && Number(minVal) > 0) next.set('minPrice', minVal);
    else next.delete('minPrice');
    if (maxVal && Number(maxVal) < 2500) next.set('maxPrice', maxVal);
    else next.delete('maxPrice');
    setSearchParams(next);
  };

  const activeChips: { label: string; clear: () => void }[] = [];
  if (q) activeChips.push({ label: `Search: "${q}"`, clear: () => updateParam('q', null) });
  if (category !== 'All')
    activeChips.push({
      label: category,
      clear: () => {
        const next = new URLSearchParams(searchParams);
        next.delete('category');
        next.delete('subcategory');
        setSearchParams(next);
      },
    });
  if (subcategory) activeChips.push({ label: subcategory, clear: () => updateParam('subcategory', null) });
  if (primeOnly) activeChips.push({ label: 'ARM+ Prime', clear: () => updateParam('primeOnly', null) });
  if (dealsOnly) activeChips.push({ label: 'Flash Drops', clear: () => updateParam('dealsOnly', null) });
  if (bestSellers) activeChips.push({ label: 'Most Coveted', clear: () => updateParam('bestSellers', null) });
  if (armChoice) activeChips.push({ label: "Editors' Picks", clear: () => updateParam('armChoice', null) });
  if (subscribeSave) activeChips.push({ label: 'Auto-Refill 10% Off', clear: () => updateParam('subscribeSave', null) });
  if (minRating) activeChips.push({ label: `${minRating}★ & up`, clear: () => updateParam('minRating', null) });
  if (minPrice || maxPrice) {
    activeChips.push({
      label: `Price: ${minPrice ? `$${minPrice}` : '$0'} – ${maxPrice ? `$${maxPrice}` : 'Any'}`,
      clear: () => {
        const next = new URLSearchParams(searchParams);
        next.delete('minPrice');
        next.delete('maxPrice');
        setSearchParams(next);
      },
    });
  }
  for (const b of selectedBrands) {
    activeChips.push({ label: b, clear: () => toggleBrand(b) });
  }

  const sliderMaxVal = maxInput ? Math.min(2500, Math.max(50, Number(maxInput))) : 2500;

  const filterPanelContent = (
    <div className="text-sm">
      <div className="flex items-center justify-between pb-4 border-b border-[#E6E3DC] dark:border-zinc-800">
        <span className="font-editorial font-semibold text-lg text-[#141413] dark:text-white">Filters</span>
        <button
          type="button"
          onClick={clearAllFilters}
          className="text-xs font-semibold text-[#A16207] dark:text-amber-400 hover:underline"
        >
          Reset
        </button>
      </div>

      {/* Accordion 1: Departments */}
      <div className="py-4 border-b border-[#E6E3DC] dark:border-zinc-800">
        <button
          type="button"
          onClick={() => toggleSection('departments')}
          aria-expanded={openSections.departments}
          className="w-full flex items-center justify-between text-left font-display font-semibold text-sm text-[#141413] dark:text-white"
        >
          <span>Departments</span>
          <ChevronDown
            className={`w-4 h-4 text-[#6B6860] transition-transform ${openSections.departments ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {openSections.departments && (
          <ul className="mt-3 space-y-2 text-xs">
            <li className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.delete('category');
                  next.delete('subcategory');
                  setSearchParams(next);
                }}
                className={`text-left flex items-center gap-2 ${
                  category === 'All'
                    ? 'text-[#A16207] dark:text-amber-400 font-semibold'
                    : 'text-[#6B6860] dark:text-zinc-400 hover:text-[#141413] dark:hover:text-white'
                }`}
              >
                <span>All Departments</span>
              </button>
            </li>
            {meta?.categories.map((cat) => (
              <li key={cat.category} className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    next.set('category', cat.category);
                    next.delete('subcategory');
                    setSearchParams(next);
                  }}
                  className={`w-full flex items-center justify-between text-left py-0.5 ${
                    category === cat.category
                      ? 'text-[#A16207] dark:text-amber-400 font-semibold'
                      : 'text-[#6B6860] dark:text-zinc-400 hover:text-[#141413] dark:hover:text-white'
                  }`}
                >
                  <span>{cat.category}</span>
                  <span className="font-mono-num text-[#6B6860]/80 dark:text-zinc-500">{cat.count}</span>
                </button>

                {category === cat.category && (
                  <div className="pl-3 space-y-1 border-l border-[#E6E3DC] dark:border-zinc-700">
                    {meta.subcategories
                      .filter((s) => s.category === cat.category)
                      .map((sub) => (
                        <button
                          key={sub.subcategory}
                          type="button"
                          onClick={() => updateParam('subcategory', sub.subcategory)}
                          className={`block w-full text-left py-0.5 text-xs ${
                            subcategory === sub.subcategory
                              ? 'font-semibold text-[#A16207] dark:text-amber-400'
                              : 'text-[#6B6860] hover:text-[#141413] dark:hover:text-white'
                          }`}
                        >
                          {sub.subcategory}
                        </button>
                      ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Accordion 2: Price Range + Interactive Slider */}
      <div className="py-4 border-b border-[#E6E3DC] dark:border-zinc-800">
        <button
          type="button"
          onClick={() => toggleSection('price')}
          aria-expanded={openSections.price}
          className="w-full flex items-center justify-between text-left font-display font-semibold text-sm text-[#141413] dark:text-white"
        >
          <span>Price Range</span>
          <ChevronDown
            className={`w-4 h-4 text-[#6B6860] transition-transform ${openSections.price ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {openSections.price && (
          <div className="mt-3 space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                applyPriceBounds(minInput, maxInput);
              }}
              className="flex items-end gap-2"
            >
              <div className="flex-1">
                <label htmlFor="min-price-input" className="block text-[11px] font-medium text-[#6B6860] mb-1">
                  Min ($)
                </label>
                <input
                  id="min-price-input"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={minInput}
                  onChange={(e) => setMinInput(e.target.value)}
                  onBlur={() => applyPriceBounds(minInput, maxInput)}
                  className="w-full rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 px-2.5 py-1.5 font-mono-num text-xs focus:border-[#A16207] focus:outline-none"
                />
              </div>
              <span className="text-[#6B6860] pb-2">–</span>
              <div className="flex-1">
                <label htmlFor="max-price-input" className="block text-[11px] font-medium text-[#6B6860] mb-1">
                  Max ($)
                </label>
                <input
                  id="max-price-input"
                  type="number"
                  min="0"
                  placeholder="2500"
                  value={maxInput}
                  onChange={(e) => setMaxInput(e.target.value)}
                  onBlur={() => applyPriceBounds(minInput, maxInput)}
                  className="w-full rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 px-2.5 py-1.5 font-mono-num text-xs focus:border-[#A16207] focus:outline-none"
                />
              </div>
            </form>

            <input
              type="range"
              min="50"
              max="2500"
              step="50"
              aria-label="Maximum price slider"
              value={sliderMaxVal}
              onChange={(e) => setMaxInput(e.target.value)}
              onMouseUp={(e) => applyPriceBounds(minInput, (e.target as HTMLInputElement).value)}
              onTouchEnd={(e) => applyPriceBounds(minInput, (e.target as HTMLInputElement).value)}
              className="atelier-range w-full h-1.5 bg-[#E6E3DC] dark:bg-zinc-700 rounded-full appearance-none cursor-pointer"
            />
          </div>
        )}
      </div>

      {/* Accordion 3: Customer Rating */}
      <div className="py-4 border-b border-[#E6E3DC] dark:border-zinc-800">
        <button
          type="button"
          onClick={() => toggleSection('rating')}
          aria-expanded={openSections.rating}
          className="w-full flex items-center justify-between text-left font-display font-semibold text-sm text-[#141413] dark:text-white"
        >
          <span>Customer Rating</span>
          <ChevronDown
            className={`w-4 h-4 text-[#6B6860] transition-transform ${openSections.rating ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {openSections.rating && (
          <div className="mt-3 space-y-2 text-xs">
            {[4.8, 4.5, 4.0].map((r) => {
              const checked = minRating === String(r);
              return (
                <label key={r} className="flex items-center gap-2.5 cursor-pointer text-[#6B6860] dark:text-zinc-300 hover:text-[#141413] dark:hover:text-white">
                  <input
                    type="radio"
                    name="catalogRating"
                    checked={checked}
                    onClick={() => {
                      if (checked) updateParam('minRating', null);
                    }}
                    onChange={() => updateParam('minRating', String(r))}
                    className="accent-[#A16207]"
                  />
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-[#B45309] fill-[#B45309] dark:text-amber-400 dark:fill-amber-400" aria-hidden="true" />
                    <span className="font-mono-num font-medium">{r.toFixed(1)} &amp; up</span>
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Accordion 4: Brands */}
      <div className="pt-4">
        <button
          type="button"
          onClick={() => toggleSection('brands')}
          aria-expanded={openSections.brands}
          className="w-full flex items-center justify-between text-left font-display font-semibold text-sm text-[#141413] dark:text-white"
        >
          <span>Brands</span>
          <ChevronDown
            className={`w-4 h-4 text-[#6B6860] transition-transform ${openSections.brands ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {openSections.brands && (
          <div className="mt-3 max-h-52 overflow-y-auto space-y-2 pr-1 text-xs">
            {meta?.brands.map((b) => (
              <label key={b.brand} className="flex items-center justify-between gap-2 cursor-pointer text-[#6B6860] dark:text-zinc-300 hover:text-[#141413] dark:hover:text-white">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(b.brand)}
                    onChange={() => toggleBrand(b.brand)}
                    className="w-4 h-4 rounded border-[#D4CEC2] accent-[#A16207]"
                  />
                  <span>{b.brand}</span>
                </span>
                <span className="font-mono-num text-[#6B6860]/80 dark:text-zinc-500">{b.count}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const quickPills = [
    {
      label: 'All',
      active: !dealsOnly && !primeOnly && !subscribeSave && !bestSellers && !armChoice && minRating !== '4.8',
      onClick: () => {
        const next = new URLSearchParams(searchParams);
        ['dealsOnly', 'primeOnly', 'subscribeSave', 'bestSellers', 'armChoice', 'minRating'].forEach((k) => next.delete(k));
        setSearchParams(next);
      },
    },
    {
      label: 'Flash Drops',
      active: dealsOnly,
      onClick: () => updateParam('dealsOnly', dealsOnly ? null : 'true'),
    },
    {
      label: 'ARM+ Prime',
      active: primeOnly,
      onClick: () => updateParam('primeOnly', primeOnly ? null : 'true'),
    },
    {
      label: 'Auto-Refill 10% Off',
      active: subscribeSave,
      onClick: () => updateParam('subscribeSave', subscribeSave ? null : 'true'),
    },
    {
      label: 'Top Rated',
      active: minRating === '4.8',
      onClick: () => updateParam('minRating', minRating === '4.8' ? null : '4.8'),
    },
    {
      label: "Editors' Picks",
      active: armChoice,
      onClick: () => updateParam('armChoice', armChoice ? null : 'true'),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-10">
      {/* Editorial Atelier Page Header */}
      <section className="mb-7">
        <div className="flex flex-wrap items-baseline gap-3 mb-4">
          <h1 className="font-editorial font-semibold text-3xl sm:text-4xl text-[#141413] dark:text-white">
            {q
              ? `Results for "${q}"`
              : dealsOnly
              ? "Today's Flash Drops"
              : bestSellers
              ? 'Most Coveted Best Sellers'
              : armChoice
              ? "Editors' Picks"
              : subscribeSave
              ? 'Auto-Refill Essentials (10% Off)'
              : category !== 'All'
              ? category
              : 'Modern Tech & Studio Gear'}
          </h1>
          <span className="font-mono-num text-sm text-[#6B6860] dark:text-zinc-400">
            {products.length} {products.length === 1 ? 'item' : 'items'}
            {products.length > 0 && (
              <>
                {' '}• from {formatPrice(Math.min(...products.map((p) => p.price)))}
              </>
            )}
          </span>
        </div>

        {/* Horizontal Quick-Filter Pills + Sort Dropdown */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E6E3DC] dark:border-zinc-800">
          <div className="flex flex-wrap items-center gap-2">
            {quickPills.map((pill) => (
              <button
                key={pill.label}
                type="button"
                onClick={pill.onClick}
                className={`px-4 py-2 rounded-full text-xs font-heading font-semibold transition-colors ${
                  pill.active
                    ? 'bg-[#141413] text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'bg-white dark:bg-[#121216] border border-[#E6E3DC] dark:border-zinc-700 text-[#141413] dark:text-zinc-200 hover:border-[#A16207]'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-white dark:bg-[#121216] text-xs font-heading font-semibold"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Filters</span>
            </button>

            <label htmlFor="catalog-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="bg-white dark:bg-[#121216] border border-[#E6E3DC] dark:border-zinc-700 rounded-full px-4 py-2 text-xs font-heading font-semibold text-[#141413] dark:text-white focus:border-[#A16207] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="bestselling">Sort: Best Selling</option>
              <option value="price_asc">Sort: Price Low to High</option>
              <option value="price_desc">Sort: Price High to Low</option>
              <option value="rating">Sort: Top Rated</option>
              <option value="discount">Sort: Biggest Discount</option>
              <option value="newest">Sort: Newest</option>
            </select>
          </div>
        </div>
      </section>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF9EC] dark:bg-amber-500/15 text-[#A16207] dark:text-amber-300 border border-[#F3E1B0] dark:border-amber-500/30 text-xs font-medium"
            >
              <span>{chip.label}</span>
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B6860] hover:text-[#A16207] px-2 py-1"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset all</span>
          </button>
        </div>
      )}

      {/* Main Content: 260px Filter Rail + 3-Column Studio Product Grid */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside className="hidden lg:block w-[260px] shrink-0 bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-5 sticky top-32">
          {filterPanelContent}
        </aside>

        <div className="flex-1 min-w-0 w-full">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-88 rounded-2xl bg-[#E6E3DC]/70 dark:bg-zinc-800 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-12 text-center space-y-4">
              <h2 className="font-editorial font-semibold text-2xl text-[#141413] dark:text-white">No exact matches found</h2>
              <p className="text-sm text-[#6B6860] dark:text-zinc-400 max-w-md mx-auto">
                Try broadening your price filter or resetting your active selections.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-6 py-2.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-heading font-semibold text-xs transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Product Filters">
          <div className="fixed inset-0 bg-zinc-950/50 backdrop-blur-xs" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative w-80 max-w-[88vw] bg-white dark:bg-[#121216] h-full p-5 overflow-y-auto z-10 border-r border-[#E6E3DC] dark:border-zinc-800">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E6E3DC] dark:border-zinc-800">
              <span className="font-editorial font-semibold text-base">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-8 h-8 rounded-full hover:bg-[#F7F6F2] dark:hover:bg-zinc-800 flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            {filterPanelContent}
          </div>
        </div>
      )}
    </div>
  );
}
