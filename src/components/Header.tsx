import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  MapPin,
  Search,
  ShoppingBag,
  Menu,
  X,
  Sun,
  Moon,
  Sparkles,
  ChevronDown,
  ChevronRight,
  User as UserIcon,
  Package,
  Heart,
  Zap,
  Wallet,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  RefreshCw,
  Bell,
  Store,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ArmLogo, PrimeBadge } from './Logo';
import { CURRENCIES, FALLBACK_PRODUCT_SVG } from '../lib/format';
import type { CurrencyCode } from '../types';
import { apiFetch } from '../lib/api';

interface AutocompletePayload {
  categories: { category: string; subcategory: string }[];
  products: {
    id: number;
    slug: string;
    title: string;
    brand?: string;
    category: string;
    price: number;
    rating: number;
    image: string;
    is_prime: number;
  }[];
  suggestions: string[];
}

export function Header() {
  const {
    user,
    addresses,
    meta,
    cart,
    currency,
    setCurrency,
    formatPrice,
    deliveryLocation,
    updateLocation,
    theme,
    toggleTheme,
    setAssistOpen,
    setCartDrawerOpen,
    loginDemo,
    logout,
  } = useStore();

  const navigate = useNavigate();
  const location = useLocation();
  const [searchScope, setSearchScope] = useState('All');
  const [query, setQuery] = useState('');
  const [autoOpen, setAutoOpen] = useState(false);
  const [autoData, setAutoData] = useState<AutocompletePayload | null>(null);
  const [megaOpen, setMegaOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [cityInput, setCityInput] = useState(deliveryLocation.city);
  const [zipInput, setZipInput] = useState(deliveryLocation.zip);

  const searchRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCityInput(deliveryLocation.city);
    setZipInput(deliveryLocation.zip);
  }, [deliveryLocation]);

  useEffect(() => {
    if (!autoOpen) return;
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (searchScope !== 'All') params.set('category', searchScope);
      apiFetch<AutocompletePayload>(`/api/products/autocomplete?${params.toString()}`)
        .then(setAutoData)
        .catch(() => {});
    }, 150);
    return () => clearTimeout(timer);
  }, [query, searchScope, autoOpen]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setAutoOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAutoOpen(false);
        setAccountOpen(false);
        setMegaOpen(false);
        setLocationModalOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAutoOpen(false);
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (searchScope !== 'All') params.set('category', searchScope);
    navigate(`/catalog?${params.toString()}`);
  };

  const isPrimeUser = Boolean(user?.is_prime);
  const isAdminUser = user?.role === 'admin';
  const isAdminRoute = location.pathname === '/admin' || location.pathname === '/seller-central';

  if (isAdminUser && isAdminRoute) {
    return (
      <>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#141413] focus:text-white focus:font-semibold"
        >
          Skip to main content
        </a>
        <header className="sticky top-0 z-40 liquid-glass border-b border-[#E6E3DC]/90 dark:border-zinc-800/90 text-[#141413] dark:text-zinc-100">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <Link to="/admin" className="rounded-xl hover:opacity-90 transition-opacity shrink-0">
                <ArmLogo variant="light" />
              </Link>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141413] dark:bg-amber-400/20 text-amber-300 dark:text-amber-300 border border-[#292826] dark:border-amber-500/30 font-mono-num text-[11px] font-bold uppercase tracking-wider">
                <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Seller Console</span>
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-white/95 dark:bg-zinc-900 hover:border-[#A16207] text-[#141413] visited:text-[#141413] dark:text-zinc-100 dark:visited:text-zinc-100 text-xs font-semibold transition-colors"
              >
                <Store className="w-3.5 h-3.5 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                <span>View Storefront</span>
              </Link>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="w-9 h-9 rounded-full border border-[#E6E3DC] dark:border-zinc-700 hover:border-[#A16207] flex items-center justify-center text-[#141413] dark:text-zinc-200 transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={async () => {
                  await loginDemo('shopper');
                  navigate('/');
                }}
                className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FEF9EC] dark:bg-amber-500/15 text-[#A16207] dark:text-amber-300 border border-[#F3E1B0] dark:border-amber-500/30 text-xs font-semibold hover:bg-amber-100/80 transition-colors"
              >
                <span>Switch to Shopper</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#141413] hover:bg-red-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-red-500 dark:hover:text-white text-white text-xs font-semibold transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>
      </>
    );
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#141413] focus:text-white focus:font-semibold"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40">
        {isAdminUser && (
          <div className="bg-[#141413] text-white text-xs border-b border-zinc-800 relative z-30">
            <div className="max-w-7xl mx-auto px-4 sm:px-8 h-9 flex items-center justify-between gap-3">
              <span className="truncate text-zinc-100">
                <strong className="text-amber-300 font-semibold">Admin Storefront Preview</strong> — Signed in as {user?.name}
              </span>
              <Link
                to="/admin"
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-zinc-950 font-heading font-bold text-[11px] hover:bg-amber-300 transition-colors"
              >
                <LayoutDashboard className="w-3 h-3" aria-hidden="true" />
                <span>Back to Seller Dashboard</span>
              </Link>
            </div>
          </div>
        )}
        {/* TIER 1: LIQUID GLASS ARCHITECTURAL TOP BAR */}
        <div className="relative z-20 liquid-glass text-[#141413] dark:text-zinc-100 border-b border-[#E6E3DC]/90 dark:border-zinc-800/90">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
            {/* Brand Logo */}
            <Link
              to="/"
              aria-label="ARM Store Home"
              className="rounded-xl hover:opacity-90 transition-opacity shrink-0"
            >
              <ArmLogo variant="light" showPrime={isPrimeUser} />
            </Link>

            {/* Centered Pill Search Bar */}
            <div ref={searchRef} className="relative flex-1 max-w-xl hidden md:block">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center w-full h-10 rounded-full bg-white/95 dark:bg-zinc-900/90 border border-[#E6E3DC] dark:border-zinc-700 pl-3.5 pr-1 focus-within:border-[#A16207] focus-within:ring-2 focus-within:ring-[#A16207]/15 transition-all"
              >
                <label htmlFor="search-dept" className="sr-only">
                  Search Department
                </label>
                <select
                  id="search-dept"
                  value={searchScope}
                  onChange={(e) => setSearchScope(e.target.value)}
                  className="bg-transparent text-[#6B6860] dark:text-zinc-300 text-xs font-medium pr-2 py-1 focus:outline-none max-w-[140px] truncate"
                >
                  <option value="All">All Departments</option>
                  {meta?.categories.map((c) => (
                    <option key={c.category} value={c.category} className="dark:bg-zinc-900">
                      {c.category}
                    </option>
                  ))}
                </select>

                <span className="h-4 w-px bg-[#E6E3DC] dark:bg-zinc-700 mx-2 shrink-0" aria-hidden="true" />

                <label htmlFor="global-search" className="sr-only">
                  Search ARM Store products, brands, and specs
                </label>
                <input
                  id="global-search"
                  type="search"
                  value={query}
                  onFocus={() => setAutoOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setAutoOpen(true);
                  }}
                  placeholder="Search studio gear, laptops, espresso..."
                  className="flex-1 px-2 text-sm text-[#141413] dark:text-zinc-100 bg-transparent placeholder:text-[#6B6860]/70 dark:placeholder:text-zinc-500 focus:outline-none"
                />

                <button
                  type="submit"
                  aria-label="Search ARM Store"
                  className="w-8 h-8 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white flex items-center justify-center transition-colors shrink-0"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>

              {/* Predictive Autocomplete Popover */}
              {autoOpen && autoData && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-[#121216] text-[#141413] dark:text-zinc-100 rounded-2xl shadow-2xl border border-[#E6E3DC] dark:border-zinc-800 overflow-hidden z-50">
                  {autoData.suggestions.length > 0 && (
                    <div className="p-3.5 border-b border-[#E6E3DC] dark:border-zinc-800">
                      <p className="text-[11px] font-mono-num font-semibold uppercase tracking-wider text-[#6B6860] mb-2">
                        Trending Searches
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {autoData.suggestions.map((sug) => (
                          <button
                            key={sug}
                            type="button"
                            onClick={() => {
                              setQuery(sug);
                              setAutoOpen(false);
                              navigate(`/catalog?q=${encodeURIComponent(sug)}`);
                            }}
                            className="px-3 py-1 rounded-full bg-[#F7F6F2] dark:bg-zinc-800 hover:bg-[#FEF9EC] hover:text-[#A16207] dark:hover:text-amber-300 text-xs font-medium flex items-center gap-1 transition-colors"
                          >
                            <Search className="w-3 h-3 text-[#6B6860]" aria-hidden="true" />
                            <span>{sug}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {autoData.categories.length > 0 && (
                    <div className="px-4 py-2 bg-[#F7F6F2] dark:bg-zinc-900/70 border-b border-[#E6E3DC] dark:border-zinc-800 flex flex-wrap gap-2">
                      {autoData.categories.map((cat) => (
                        <button
                          key={`${cat.category}-${cat.subcategory}`}
                          type="button"
                          onClick={() => {
                            setAutoOpen(false);
                            navigate(
                              `/catalog?category=${encodeURIComponent(cat.category)}&subcategory=${encodeURIComponent(cat.subcategory)}`
                            );
                          }}
                          className="text-xs font-semibold text-[#A16207] dark:text-amber-400 hover:underline"
                        >
                          in {cat.category} &rsaquo; {cat.subcategory}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="divide-y divide-[#E6E3DC]/70 dark:divide-zinc-800 max-h-[340px] overflow-y-auto">
                    {autoData.products.map((prod) => (
                      <Link
                        key={prod.id}
                        to={`/product/${prod.slug}`}
                        onClick={() => setAutoOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F7F6F2] dark:hover:bg-zinc-800/70 transition-colors"
                      >
                        <img
                          src={prod.image}
                          alt=""
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                          }}
                          className="w-11 h-11 rounded-lg object-cover bg-[#F0EEE9] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{prod.title}</p>
                          <div className="flex items-center gap-2 text-xs text-[#6B6860] dark:text-zinc-400">
                            <span>{prod.category}</span>
                            {Boolean(prod.is_prime) && <PrimeBadge compact />}
                          </div>
                        </div>
                        <span className="font-mono-num font-bold text-sm text-[#141413] dark:text-white shrink-0">
                          {formatPrice(prod.price)}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Trailing Utility Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLocationModalOpen(true)}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-white/90 dark:bg-zinc-900 text-[#141413] dark:text-zinc-200 text-xs font-medium hover:border-[#A16207] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#A16207] dark:text-amber-400 shrink-0" aria-hidden="true" />
                <span>
                  {deliveryLocation.city} {deliveryLocation.zip}
                </span>
              </button>

              <label htmlFor="currency-picker" className="sr-only">
                Display Currency
              </label>
              <div className="relative hidden xl:inline-flex items-center shrink-0">
                <select
                  id="currency-picker"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="appearance-none whitespace-nowrap bg-white/90 dark:bg-zinc-900 hover:border-[#A16207] text-[#141413] dark:text-zinc-200 font-mono-num text-xs font-semibold pl-3 pr-7 py-1.5 rounded-full border border-[#E6E3DC] dark:border-zinc-700 focus:outline-none focus:border-[#A16207] cursor-pointer transition-colors"
                >
                  {Object.keys(CURRENCIES).map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-3.5 h-3.5 text-[#6B6860] pointer-events-none absolute right-2.5"
                  aria-hidden="true"
                />
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B6860] dark:text-zinc-300 hover:bg-[#E6E3DC]/60 dark:hover:bg-zinc-800 transition-colors"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
                ) : (
                  <Moon className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              {/* Account & Lists Dropdown */}
              <div ref={accountRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen((o) => !o)}
                  className="px-2.5 py-1.5 rounded-full hover:bg-[#E6E3DC]/60 dark:hover:bg-zinc-800 transition-colors text-[#141413] dark:text-zinc-200 flex items-center gap-1.5 text-sm font-medium"
                >
                  <UserIcon className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline text-xs font-semibold">
                    {user ? user.name.split(' ')[0] : 'Account'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#6B6860] hidden sm:inline" aria-hidden="true" />
                </button>

                {accountOpen && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-[#121216] text-[#141413] dark:text-zinc-100 rounded-2xl shadow-2xl border border-[#E6E3DC] dark:border-zinc-800 p-4 z-50">
                    {!user ? (
                      <div className="space-y-2.5 pb-3 border-b border-[#E6E3DC] dark:border-zinc-800">
                        <Link
                          to="/auth"
                          onClick={() => setAccountOpen(false)}
                          className="block w-full py-2.5 px-4 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-heading font-semibold text-xs text-center transition-colors"
                        >
                          Sign In / Create Account
                        </Link>
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              loginDemo('shopper');
                              setAccountOpen(false);
                            }}
                            className="px-2.5 py-2 rounded-xl bg-[#FEF9EC] dark:bg-amber-500/15 hover:bg-amber-100/80 text-[#A16207] dark:text-amber-300 border border-[#F3E1B0] dark:border-amber-500/30 text-xs font-semibold text-center transition-colors"
                          >
                            1-Click Prime Demo
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await loginDemo('admin');
                              setAccountOpen(false);
                              navigate('/admin');
                            }}
                            className="px-2.5 py-2 rounded-xl bg-[#F7F6F2] dark:bg-zinc-800 hover:bg-[#E6E3DC] text-[#141413] dark:text-zinc-200 text-xs font-semibold text-center transition-colors"
                          >
                            1-Click Seller Admin
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="pb-3 mb-3 border-b border-[#E6E3DC] dark:border-zinc-800">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-heading font-bold text-sm truncate">{user.name}</p>
                          {Boolean(user.is_prime) && <PrimeBadge compact />}
                        </div>
                        <p className="text-xs text-[#6B6860] dark:text-zinc-400 truncate">{user.email}</p>
                        <div className="mt-2 px-3 py-1.5 rounded-xl bg-[#FEF9EC] dark:bg-amber-500/15 border border-[#F3E1B0] dark:border-amber-500/30 text-[#A16207] dark:text-amber-300 text-xs font-semibold flex items-center justify-between">
                          <span>ARM Wallet Balance</span>
                          <span className="font-mono-num font-bold">
                            {formatPrice(user.wallet_balance)}
                          </span>
                        </div>
                      </div>
                    )}

                    <nav className="space-y-1 text-xs font-medium">
                      <Link
                        to="/orders"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800"
                      >
                        <Package className="w-4 h-4 text-[#6B6860]" aria-hidden="true" />
                        <span>Orders, Tracking &amp; Invoices</span>
                      </Link>
                      <Link
                        to="/account?tab=wishlists"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800"
                      >
                        <Heart className="w-4 h-4 text-rose-500" aria-hidden="true" />
                        <span>Curated Wishlists</span>
                      </Link>
                      <Link
                        to="/account?tab=subscriptions"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800"
                      >
                        <RefreshCw className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                        <span>Subscribe &amp; Save Auto-Refills</span>
                      </Link>
                      <Link
                        to="/account?tab=alerts"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800"
                      >
                        <Bell className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                        <span>Price Drop Alerts</span>
                      </Link>
                      <Link
                        to="/account?tab=prime"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800"
                      >
                        <Zap className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                        <span>ARM+ Prime Membership</span>
                      </Link>
                      <Link
                        to="/account?tab=wallet"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800"
                      >
                        <Wallet className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                        <span>Gift Cards &amp; ARM Wallet</span>
                      </Link>
                      {isAdminUser && (
                        <Link
                          to="/admin"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800 font-semibold text-[#A16207] dark:text-amber-400"
                        >
                          <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                          <span>Seller Dashboard</span>
                        </Link>
                      )}
                    </nav>

                    {user && (
                      <div className="mt-3 pt-3 border-t border-[#E6E3DC] dark:border-zinc-800 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            const nextPersona = user.role === 'admin' ? 'shopper' : 'admin';
                            await loginDemo(nextPersona);
                            setAccountOpen(false);
                            navigate(nextPersona === 'admin' ? '/admin' : '/');
                          }}
                          className="text-xs font-semibold text-[#A16207] dark:text-amber-400 hover:underline"
                        >
                          Switch to {user.role === 'admin' ? 'Shopper Demo' : 'Seller Admin'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            logout();
                            setAccountOpen(false);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                        >
                          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Orders Link */}
              <Link
                to="/orders"
                className="hidden sm:inline-flex items-center px-2.5 py-1.5 rounded-full hover:bg-[#E6E3DC]/60 dark:hover:bg-zinc-800 text-[#141413] dark:text-zinc-200 transition-colors font-medium text-xs shrink-0"
              >
                Orders
              </Link>

              {/* Shopping Bag Pill (Opens Mini-Bag Drawer) */}
              <button
                type="button"
                onClick={() => {
                  if (location.pathname === '/cart') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    setCartDrawerOpen(true);
                  }
                }}
                aria-label={`Shopping Bag with ${cart.summary.totalCartQuantity} items`}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-white/90 dark:bg-zinc-900 hover:border-[#A16207] text-[#141413] dark:text-white transition-colors shrink-0"
              >
                <ShoppingBag className="w-4 h-4 text-[#141413] dark:text-zinc-200" aria-hidden="true" />
                <span
                  aria-live="polite"
                  className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#141413] dark:bg-amber-400 text-white dark:text-zinc-950 font-mono-num font-bold text-[11px] flex items-center justify-center"
                >
                  {cart.summary.totalCartQuantity}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="md:hidden px-4 pb-3">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center w-full h-10 rounded-full bg-white dark:bg-zinc-900 border border-[#E6E3DC] dark:border-zinc-700 pl-3.5 pr-1"
            >
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search studio gear, laptops, espresso..."
                aria-label="Search ARM Store"
                className="flex-1 text-sm bg-transparent focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="w-8 h-8 rounded-full bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950 flex items-center justify-center"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>

        {/* TIER 2: AIRY LIQUID GLASS SUB-NAVIGATION STRIP */}
        <div className="relative z-10 liquid-glass text-[#6B6860] dark:text-zinc-300 border-b border-[#E6E3DC]/80 dark:border-zinc-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 h-11 flex items-center justify-between gap-3 text-xs font-medium">
            <nav aria-label="Department quick navigation" className="flex items-center gap-4 sm:gap-5 overflow-x-auto no-scrollbar min-w-0">
              <button
                type="button"
                onClick={() => setMegaOpen(true)}
                className="shrink-0 inline-flex items-center gap-1.5 text-[#141413] dark:text-white font-semibold hover:text-[#A16207] dark:hover:text-amber-400 transition-colors"
              >
                <Menu className="w-3.5 h-3.5" aria-hidden="true" />
                <span>All Departments</span>
              </button>

              <Link
                to="/catalog"
                className={`shrink-0 py-2.5 transition-colors ${
                  location.pathname === '/catalog' && !location.search
                    ? 'text-[#A16207] dark:text-amber-400 font-semibold border-b-2 border-[#A16207]'
                    : 'hover:text-[#141413] dark:hover:text-white'
                }`}
              >
                All Tech
              </Link>

              <Link
                to="/catalog?category=Computers+%26+Silicon"
                className="shrink-0 hover:text-[#141413] dark:hover:text-white transition-colors"
              >
                Laptops &amp; Silicon
              </Link>

              <Link
                to="/catalog?category=Electronics+%26+Audio"
                className="shrink-0 hover:text-[#141413] dark:hover:text-white transition-colors"
              >
                Studio Audio
              </Link>

              <Link
                to="/catalog?category=Smart+Home"
                className="hidden sm:inline-block shrink-0 hover:text-[#141413] dark:hover:text-white transition-colors"
              >
                Smart Home
              </Link>

              <Link
                to="/catalog?category=Home+%26+Kitchen"
                className="hidden md:inline-block shrink-0 hover:text-[#141413] dark:hover:text-white transition-colors"
              >
                Espresso &amp; Home
              </Link>

              <Link
                to="/catalog?category=Gaming"
                className="hidden lg:inline-block shrink-0 hover:text-[#141413] dark:hover:text-white transition-colors"
              >
                Gaming
              </Link>

              <Link
                to="/catalog?dealsOnly=true"
                className="shrink-0 text-[#A16207] dark:text-amber-400 font-semibold hover:underline"
              >
                Flash Drops
              </Link>

              {isAdminUser && (
                <Link
                  to="/admin"
                  className="hidden xl:inline-block shrink-0 font-semibold text-[#A16207] dark:text-amber-400 hover:underline"
                >
                  Seller Dashboard
                </Link>
              )}
            </nav>

            <button
              type="button"
              onClick={() => setAssistOpen(true)}
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FEF9EC] hover:bg-amber-100/80 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 border border-[#F3E1B0] dark:border-amber-500/30 text-[#A16207] dark:text-amber-300 font-heading font-semibold text-xs transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ask ARM Assist</span>
            </button>
          </div>
        </div>
      </header>

      {/* ALL-DEPARTMENTS SLIDE-OVER MEGA DRAWER */}
      {megaOpen && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="All Departments Menu">
          <div
            className="fixed inset-0 bg-zinc-950/45 backdrop-blur-xs"
            onClick={() => setMegaOpen(false)}
          />
          <div className="relative w-80 max-w-[88vw] bg-white dark:bg-[#121216] h-full shadow-2xl flex flex-col z-10 overflow-hidden border-r border-[#E6E3DC] dark:border-zinc-800">
            <div className="px-5 py-4 border-b border-[#E6E3DC] dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#141413] text-amber-400 flex items-center justify-center font-heading font-bold text-sm">
                  {user ? user.name[0] : 'A'}
                </div>
                <div>
                  <p className="font-heading font-bold text-sm text-[#141413] dark:text-white">
                    {user ? user.name : 'Guest Shopper'}
                  </p>
                  <p className="text-[11px] text-[#6B6860] dark:text-zinc-400">
                    {isPrimeUser ? 'ARM+ Prime Active' : 'Browse All Departments'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMegaOpen(false)}
                aria-label="Close departments menu"
                className="w-8 h-8 rounded-full hover:bg-[#F7F6F2] dark:hover:bg-zinc-800 flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <div>
                <h3 className="px-2 font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[#6B6860] mb-2">
                  Curated Collections
                </h3>
                <div className="space-y-1 text-sm font-medium">
                  <Link
                    to="/catalog?bestSellers=true"
                    onClick={() => setMegaOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800"
                  >
                    <span>Most Coveted</span>
                    <ChevronRight className="w-4 h-4 text-[#6B6860]" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/catalog?dealsOnly=true"
                    onClick={() => setMegaOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800 text-[#A16207] dark:text-amber-400 font-semibold"
                  >
                    <span>Today&apos;s Flash Drops</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/catalog?armChoice=true"
                    onClick={() => setMegaOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800"
                  >
                    <span>Editors&apos; Picks</span>
                    <ChevronRight className="w-4 h-4 text-[#6B6860]" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/catalog?subscribeSave=true"
                    onClick={() => setMegaOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800"
                  >
                    <span>Auto-Refill 10% Off</span>
                    <ChevronRight className="w-4 h-4 text-[#6B6860]" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div>
                <h3 className="px-2 font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[#6B6860] mb-2">
                  Departments
                </h3>
                <div className="space-y-1 text-sm font-medium">
                  {meta?.categories.map((cat) => (
                    <Link
                      key={cat.category}
                      to={`/catalog?category=${encodeURIComponent(cat.category)}`}
                      onClick={() => setMegaOpen(false)}
                      className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800"
                    >
                      <span>{cat.category}</span>
                      <span className="font-mono-num text-xs text-[#6B6860]">{cat.count}</span>
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="px-2 font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[#6B6860] mb-2">
                  Account &amp; Seller Tools
                </h3>
                <div className="space-y-1 text-sm font-medium">
                  <Link
                    to="/account"
                    onClick={() => setMegaOpen(false)}
                    className="block px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800"
                  >
                    Account, Lists &amp; Alerts
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setMegaOpen(false)}
                    className="block px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800"
                  >
                    Orders &amp; Tax Invoices
                  </Link>
                  <Link
                    to="/seller-central"
                    onClick={() => setMegaOpen(false)}
                    className="block px-3 py-2 rounded-xl hover:bg-[#F7F6F2] dark:hover:bg-zinc-800 text-[#A16207] dark:text-amber-400 font-semibold"
                  >
                    ARM Seller Central
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELIVER TO LOCATION MODAL */}
      {locationModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Choose your delivery location"
        >
          <div
            className="fixed inset-0 bg-zinc-950/50 backdrop-blur-xs"
            onClick={() => setLocationModalOpen(false)}
          />
          <div className="relative w-full max-w-md bg-white dark:bg-[#121216] rounded-3xl shadow-2xl border border-[#E6E3DC] dark:border-zinc-800 overflow-hidden z-10">
            <div className="px-6 py-4 bg-[#F7F6F2] dark:bg-zinc-900 flex items-center justify-between border-b border-[#E6E3DC] dark:border-zinc-800">
              <h2 className="font-heading font-bold text-lg text-[#141413] dark:text-white">Delivery Destination</h2>
              <button
                type="button"
                onClick={() => setLocationModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full hover:bg-[#E6E3DC]/60 dark:hover:bg-zinc-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-[#6B6860] dark:text-zinc-400">
                Delivery speeds, overnight cutoffs, and ARM Locker pickup options update immediately for your location.
              </p>

              {addresses.length > 0 && (
                <div className="space-y-2">
                  <p className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[#6B6860]">
                    Saved Addresses &amp; Lockers
                  </p>
                  {addresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={async () => {
                        await updateLocation(addr.city, addr.zip);
                        setLocationModalOpen(false);
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs transition-colors ${
                        deliveryLocation.zip === addr.zip && deliveryLocation.city === addr.city
                          ? 'border-[#A16207] bg-[#FEF9EC] dark:bg-amber-500/15'
                          : 'border-[#E6E3DC] dark:border-zinc-800 hover:border-[#A16207]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-[#141413] dark:text-white">
                        <span>
                          {addr.full_name} — {addr.label}
                        </span>
                        {Boolean(addr.is_locker) && (
                          <span className="px-2 py-0.5 rounded-full bg-[#FEF9EC] dark:bg-amber-500/20 text-[#A16207] dark:text-amber-300 text-[10px]">
                            ARM Locker
                          </span>
                        )}
                      </div>
                      <p className="text-[#6B6860] dark:text-zinc-400 mt-0.5">
                        {addr.street}, {addr.city}, {addr.state} {addr.zip}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!cityInput.trim() || !zipInput.trim()) return;
                  await updateLocation(cityInput.trim(), zipInput.trim());
                  setLocationModalOpen(false);
                }}
                className="space-y-3 pt-2 border-t border-[#E6E3DC] dark:border-zinc-800"
              >
                <p className="font-mono-num text-[11px] font-semibold uppercase tracking-wider text-[#6B6860]">
                  Or Enter City &amp; Postal Code
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="loc-city" className="block text-xs font-semibold mb-1">
                      City
                    </label>
                    <input
                      id="loc-city"
                      type="text"
                      required
                      value={cityInput}
                      onChange={(e) => setCityInput(e.target.value)}
                      placeholder="e.g. San Francisco"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-sm focus:outline-none focus:border-[#A16207]"
                    />
                  </div>
                  <div>
                    <label htmlFor="loc-zip" className="block text-xs font-semibold mb-1">
                      ZIP / Postal Code
                    </label>
                    <input
                      id="loc-zip"
                      type="text"
                      required
                      value={zipInput}
                      onChange={(e) => setZipInput(e.target.value)}
                      placeholder="e.g. 94107"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-sm focus:outline-none focus:border-[#A16207]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-heading font-semibold text-xs transition-colors"
                >
                  Apply Location
                </button>
              </form>

              <div className="flex items-center gap-2 text-[11px] text-[#A16207] dark:text-amber-400">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Eligible for ARM+ Overnight &amp; Locker Fulfillment</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
