import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Heart,
  Zap,
  Wallet,
  MapPin,
  Plus,
  ShoppingCart,
  Trash2,
  Gift,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
  Bell,
  SkipForward,
  PauseCircle,
  PlayCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product, Wishlist } from '../types';
import { apiFetch } from '../lib/api';
import { FALLBACK_PRODUCT_SVG } from '../lib/format';
import { PrimeBadge } from '../components/Logo';

interface SubscriptionRecord {
  id: number;
  product_id: number;
  slug: string;
  title: string;
  brand: string;
  image: string;
  standard_price: number;
  unit_price: number;
  quantity: number;
  interval_label: string;
  status: 'Active' | 'Paused' | 'Cancelled';
  next_delivery_date: string;
}

interface PriceAlertRecord {
  id: number;
  product_id: number;
  slug: string;
  title: string;
  brand: string;
  image: string;
  target_price: number;
  current_price: number;
  original_price: number;
  is_deal: number;
  created_at: string;
}

export function AccountPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'wishlists';

  const {
    user,
    isLoadingAuth,
    addresses,
    availableGiftCards,
    formatPrice,
    loginDemo,
    refreshMe,
    addToCart,
    notify,
  } = useStore();

  const [wishlists, setWishlists] = useState<Wishlist[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>([]);
  const [priceAlerts, setPriceAlerts] = useState<PriceAlertRecord[]>([]);
  const [selectedListId, setSelectedListId] = useState<number | null>(null);
  const [newListName, setNewListName] = useState('');
  const [giftCode, setGiftCode] = useState('');

  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    full_name: '',
    phone: '+1 (206) 555-0199',
    street: '',
    city: 'Seattle',
    state: 'WA',
    zip: '98101',
    is_locker: false,
  });

  const loadWishlists = useCallback(async () => {
    if (!user) return;
    const res = await apiFetch<{ wishlists: Wishlist[] }>('/api/wishlists');
    setWishlists(res.wishlists);
    if (res.wishlists[0]) {
      setSelectedListId((prev) =>
        prev && res.wishlists.some((w) => w.id === prev) ? prev : res.wishlists[0].id
      );
    }
  }, [user]);

  const loadExtras = useCallback(async () => {
    if (!user) return;
    try {
      const [subsRes, alertsRes] = await Promise.all([
        apiFetch<{ subscriptions: SubscriptionRecord[] }>('/api/subscriptions'),
        apiFetch<{ alerts: PriceAlertRecord[] }>('/api/price-alerts'),
      ]);
      setSubscriptions(subsRes.subscriptions);
      setPriceAlerts(alertsRes.alerts);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    loadWishlists();
    loadExtras();
  }, [loadWishlists, loadExtras]);

  if (isLoadingAuth) {
    return (
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="h-28 rounded-3xl bg-[#E6E3DC] dark:bg-zinc-800 animate-pulse" />
        <div className="h-72 rounded-3xl bg-[#E6E3DC] dark:bg-zinc-800 animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-8 space-y-4 shadow-sm">
          <h1 className="font-display font-bold text-3xl text-[#141413] dark:text-white">Your ARM Account Hub</h1>
          <p className="text-sm text-[#6B6860] dark:text-zinc-400">
            Sign in to manage Wishlists, ARM Prime membership, Gift Card Wallet balance, and saved ARM Locker addresses.
          </p>
          <button
            type="button"
            onClick={() => loginDemo('shopper')}
            className="w-full py-3 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-sm transition-colors"
          >
            1-Click Demo: Alex Mercer (Prime Account)
          </button>
          <Link to="/auth" className="block text-xs font-bold text-[#A16207] dark:text-amber-400 hover:underline">
            Sign in or Register
          </Link>
        </div>
      </div>
    );
  }

  const currentList = wishlists.find((w) => w.id === selectedListId) || wishlists[0];

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    try {
      await apiFetch('/api/wishlists', {
        method: 'POST',
        body: JSON.stringify({ name: newListName.trim(), privacy: 'private' }),
      });
      setNewListName('');
      await loadWishlists();
      notify('New Wishlist created!');
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const handleRemoveWishlistItem = async (productId: number) => {
    if (!currentList) return;
    await apiFetch('/api/wishlists/toggle', {
      method: 'POST',
      body: JSON.stringify({ productId, wishlistId: currentList.id }),
    });
    await Promise.all([loadWishlists(), refreshMe()]);
    notify('Removed from list', 'info');
  };

  const handleMoveWishlistItemToCart = async (productId: number) => {
    const res = await apiFetch<{ product: Product }>(`/api/products/${productId}`);
    await addToCart({ product: res.product, quantity: 1 });
  };

  const handlePrimeChange = async (plan: 'monthly' | 'annual' | 'none') => {
    const res = await apiFetch<{ message: string }>('/api/auth/prime', {
      method: 'POST',
      body: JSON.stringify({ plan }),
    });
    await refreshMe();
    notify(res.message);
  };

  const handleRedeemCard = async (codeToUse?: string, topUpAmount?: number) => {
    try {
      const res = await apiFetch<{ message: string }>('/api/auth/gift-cards/redeem', {
        method: 'POST',
        body: JSON.stringify({ code: codeToUse ?? giftCode, topUpAmount }),
      });
      setGiftCode('');
      await refreshMe();
      notify(res.message);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/auth/addresses', {
        method: 'POST',
        body: JSON.stringify({ ...newAddr, is_default: false }),
      });
      setNewAddr({ ...newAddr, full_name: '', street: '' });
      await refreshMe();
      notify('Address added to your address book!');
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Account Profile Header */}
      <div className="bento-obsidian border border-zinc-800 text-white rounded-3xl px-6 py-6 sm:px-8 sm:py-8 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#A16207] text-white flex items-center justify-center font-display font-extrabold text-2xl">
            {user.name[0]}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-editorial font-semibold text-2xl sm:text-3xl text-white">{user.name}</h1>
              {Boolean(user.is_prime) && <PrimeBadge />}
            </div>
            <p className="text-xs text-zinc-300">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 text-right">
            <span className="block text-[11px] text-zinc-300">ARM Pay Wallet</span>
            <strong className="font-mono-num font-bold text-lg text-amber-300">
              {formatPrice(user.wallet_balance)}
            </strong>
          </div>
          <Link
            to="/orders"
            className="px-5 py-2.5 rounded-full bg-white text-[#141413] hover:bg-[#F0EEE9] font-display font-bold text-xs transition-colors"
          >
            View Orders &amp; Tracking
          </Link>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E6E3DC] dark:border-zinc-800 pb-3">
        {[
          { id: 'wishlists', label: 'Wishlists & Registries', icon: Heart },
          { id: 'subscriptions', label: 'Subscribe & Save', icon: RefreshCw },
          { id: 'alerts', label: 'Price Alerts', icon: Bell },
          { id: 'prime', label: 'ARM Prime Membership', icon: Zap },
          { id: 'wallet', label: 'Gift Cards & ARM Wallet', icon: Wallet },
          { id: 'addresses', label: 'Addresses & ARM Lockers', icon: MapPin },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSearchParams({ tab: tab.id })}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-display font-bold text-xs sm:text-sm transition-colors ${
                active
                  ? 'bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950'
                  : 'bg-white dark:bg-[#121216] border border-[#E6E3DC] dark:border-zinc-800 text-[#141413]/85 dark:text-zinc-300 hover:bg-[#F7F6F2] dark:hover:bg-zinc-800'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: WISHLISTS */}
      {activeTab === 'wishlists' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-5 space-y-4">
            <h2 className="font-display font-bold text-base text-[#141413] dark:text-white">Your Lists</h2>
            <div className="space-y-1.5">
              {wishlists.map((wl) => (
                <button
                  key={wl.id}
                  type="button"
                  onClick={() => setSelectedListId(wl.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    currentList?.id === wl.id
                      ? 'bg-[#FEF9EC] dark:bg-amber-500/15 text-[#A16207] dark:text-amber-300 font-bold border border-[#A16207]/40 dark:border-amber-500/30'
                      : 'text-[#141413]/85 dark:text-zinc-300 hover:bg-[#F7F6F2] dark:hover:bg-zinc-800'
                  }`}
                >
                  <span>{wl.name}</span>
                  <span className="text-[#6B6860]/80 tabular-nums">{wl.items.length} items</span>
                </button>
              ))}
            </div>

            <form onSubmit={handleCreateList} className="pt-3 border-t border-[#E6E3DC]/70 dark:border-zinc-800 space-y-2">
              <label htmlFor="new-wl" className="block text-xs font-bold text-[#6B6860] dark:text-zinc-400">
                Create a New List
              </label>
              <div className="flex gap-2">
                <input
                  id="new-wl"
                  type="text"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="e.g. Studio Setup 2027"
                  className="flex-1 px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-xs text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white text-xs font-bold flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Create</span>
                </button>
              </div>
            </form>
          </aside>

          <section className="lg:col-span-8 bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-xl text-[#141413] dark:text-white">
                {currentList?.name || 'My Shopping List'}
              </h2>
              <span className="text-xs uppercase font-bold text-[#6B6860]/80">
                {currentList?.privacy} list
              </span>
            </div>

            {!currentList || currentList.items.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm text-[#6B6860] dark:text-zinc-400">
                  No items saved in this list yet. Tap the heart icon on any product card to save items for later.
                </p>
                <Link
                  to="/catalog"
                  className="inline-block px-5 py-2.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs transition-colors"
                >
                  Discover Products
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#E6E3DC]/70 dark:divide-zinc-800">
                {currentList.items.map((item) => (
                  <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center gap-4">
                    <img
                      src={item.image}
                      alt={item.title}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                      }}
                      className="w-24 h-24 rounded-2xl object-cover bg-[#F0EEE9] dark:bg-zinc-900 shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <Link
                        to={`/product/${item.slug}`}
                        className="font-display font-bold text-sm text-[#141413] dark:text-white hover:text-[#A16207] dark:hover:text-amber-400 line-clamp-2"
                      >
                        {item.title}
                      </Link>
                      <p className="font-display font-extrabold text-lg text-[#A16207] dark:text-amber-400 tabular-nums">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                    <div className="flex sm:flex-col gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveWishlistItemToCart(item.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs transition-colors"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add to Bag</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveWishlistItem(item.id)}
                        className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full border border-[#E6E3DC] dark:border-zinc-700 text-xs text-red-600 font-semibold hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: ARM PRIME HUB */}
      {activeTab === 'prime' && (
        <section className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 sm:p-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <PrimeBadge />
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#141413] dark:text-white">
              {user.is_prime
                ? `Your ARM Prime (${user.prime_plan.toUpperCase()}) Membership is Active`
                : 'Fast, Free Overnight Delivery & Exclusive Savings with ARM Prime'}
            </h2>
            <p className="text-sm text-[#6B6860] dark:text-zinc-400">
              Enjoy zero-minimum FREE overnight shipping, exclusive 20% voucher <strong>PRIME20</strong>, early access to Flash Drops, and ARM Day green rewards.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div
              className={`p-6 rounded-3xl border-2 space-y-4 ${
                user.prime_plan === 'monthly'
                  ? 'border-[#A16207] bg-[#FEF9EC]/60 dark:bg-amber-500/10'
                  : 'border-[#E6E3DC] dark:border-zinc-800'
              }`}
            >
              <div className="flex justify-between items-baseline">
                <h3 className="font-display font-bold text-xl text-[#141413] dark:text-white">Prime Monthly</h3>
                <span className="font-display font-extrabold text-2xl text-[#141413] dark:text-white tabular-nums">
                  {formatPrice(14.99)}<span className="text-xs font-normal text-[#6B6860]">/mo</span>
                </span>
              </div>
              <ul className="space-y-2 text-xs text-[#6B6860] dark:text-zinc-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" /> Unlimited FREE Overnight Delivery</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" /> Exclusive PRIME20 Promo Voucher</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" /> Flexible — pause anytime in 1 click</li>
              </ul>
              <button
                type="button"
                onClick={() => handlePrimeChange('monthly')}
                className="w-full py-3 rounded-full bg-[#141413] hover:bg-gray-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white font-display font-bold text-xs transition-colors"
              >
                {user.prime_plan === 'monthly' ? 'Active Plan' : 'Activate Monthly Prime'}
              </button>
            </div>

            <div
              className={`p-6 rounded-3xl border-2 space-y-4 relative ${
                user.prime_plan === 'annual'
                  ? 'border-[#A16207] bg-[#FEF9EC]/60 dark:bg-amber-500/10'
                  : 'border-[#E6E3DC] dark:border-zinc-800'
              }`}
            >
              <span className="absolute -top-3 right-5 px-3 py-0.5 rounded-full bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950 font-display font-bold text-[11px]">
                SAVE 22% BEST VALUE
              </span>
              <div className="flex justify-between items-baseline">
                <h3 className="font-display font-bold text-xl text-[#141413] dark:text-white">Prime Annual</h3>
                <span className="font-display font-extrabold text-2xl text-[#141413] dark:text-white tabular-nums">
                  {formatPrice(139)}<span className="text-xs font-normal text-[#6B6860]">/yr</span>
                </span>
              </div>
              <ul className="space-y-2 text-xs text-[#6B6860] dark:text-zinc-300">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" /> Everything in Monthly + 2 Months Free</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" /> Priority 30-Minute Flash Drop Access</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" /> Extended 3-Year OLED &amp; Silicon Concierge</li>
              </ul>
              <button
                type="button"
                onClick={() => handlePrimeChange('annual')}
                className="w-full py-3 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs transition-colors"
              >
                {user.prime_plan === 'annual' ? 'Active Plan' : 'Activate Annual Prime'}
              </button>
            </div>
          </div>

          {Boolean(user.is_prime) && (
            <button
              type="button"
              onClick={() => handlePrimeChange('none')}
              className="text-xs text-[#6B6860] hover:text-red-600 font-semibold underline"
            >
              Pause ARM Prime Membership
            </button>
          )}
        </section>
      )}

      {/* TAB 3: GIFT CARDS & ARM WALLET */}
      {activeTab === 'wallet' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-6">
            <div className="p-6 rounded-3xl bg-gradient-to-br from-[#141413] via-[#27221B] to-[#451A03] text-white flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-amber-200 font-bold">
                  Available ARM Pay Balance
                </p>
                <p className="font-display font-extrabold text-4xl mt-1 tabular-nums">
                  {formatPrice(user.wallet_balance)}
                </p>
                <p className="text-xs text-zinc-200 mt-2">
                  Never expires • Applies automatically at checkout when selected
                </p>
              </div>
              <Gift className="w-12 h-12 text-amber-200 opacity-90 shrink-0" aria-hidden="true" />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRedeemCard();
              }}
              className="space-y-2.5"
            >
              <label htmlFor="gc-input" className="block font-display font-bold text-sm text-[#141413] dark:text-white">
                Redeem an ARM Gift Card Claim Code
              </label>
              <div className="flex gap-2">
                <input
                  id="gc-input"
                  type="text"
                  value={giftCode}
                  onChange={(e) => setGiftCode(e.target.value)}
                  placeholder="e.g. ARM-GIFT-50"
                  className="flex-1 px-4 py-2.5 rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-sm font-bold uppercase text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs transition-colors"
                >
                  Apply to Balance
                </button>
              </div>
            </form>

            {/* Instant Wallet Reload */}
            <div className="space-y-2 pt-2 border-t border-[#E6E3DC]/70 dark:border-zinc-800">
              <p className="font-display font-bold text-sm text-[#141413] dark:text-white">1-Click Instant Wallet Reload</p>
              <div className="flex flex-wrap gap-2.5">
                {[25, 50, 100, 250].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => handleRedeemCard(undefined, amt)}
                    className="px-4 py-2 rounded-full border border-[#E6E3DC] dark:border-zinc-700 hover:border-[#A16207] text-[#141413] dark:text-zinc-200 font-display font-bold text-xs tabular-nums transition-colors"
                  >
                    + Reload {formatPrice(amt)}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <aside className="lg:col-span-5 bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-4">
            <h3 className="font-display font-bold text-base text-[#141413] dark:text-white">Unredeemed Demo Gift Vouchers</h3>
            <p className="text-xs text-[#6B6860] dark:text-zinc-400">
              Click any live claim voucher below to test instant SQLite Gift Card redemption:
            </p>
            {availableGiftCards.length === 0 ? (
              <p className="text-xs text-[#A16207] dark:text-amber-400 font-semibold">
                All sample gift vouchers have been redeemed into ARM Wallets! Use 1-Click Reload on the left anytime.
              </p>
            ) : (
              <div className="space-y-2.5">
                {availableGiftCards.map((gc) => (
                  <div
                    key={gc.code}
                    className="p-3.5 rounded-2xl border border-dashed border-[#A16207]/40 bg-[#FEF9EC]/70 dark:bg-amber-500/10 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-display font-extrabold text-sm text-[#141413] dark:text-white">{gc.code}</p>
                      <p className="text-xs text-[#6B6860] dark:text-zinc-400">Value: {formatPrice(gc.amount)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRedeemCard(gc.code)}
                      className="px-3.5 py-1.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs transition-colors"
                    >
                      Redeem Now
                    </button>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* TAB 4: ADDRESSES & ARM LOCKERS */}
      {activeTab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-sm text-[#141413] dark:text-white">{addr.label}</span>
                    {Boolean(addr.is_default) && (
                      <span className="px-2 py-0.5 rounded-full bg-[#FEF9EC] dark:bg-amber-500/20 text-[#A16207] dark:text-amber-300 text-[10px] font-bold">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="font-bold text-[#141413] dark:text-white pt-1">{addr.full_name}</p>
                  <p className="text-[#6B6860] dark:text-zinc-400">{addr.street}</p>
                  <p className="text-[#6B6860] dark:text-zinc-400">
                    {addr.city}, {addr.state} {addr.zip}
                  </p>
                  <p className="text-[#6B6860]/80">{addr.phone}</p>
                </div>

                <div className="flex items-center gap-3 text-xs font-semibold pt-2 border-t border-[#E6E3DC]/70 dark:border-zinc-800">
                  {!addr.is_default && (
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/auth/addresses/${addr.id}/default`, { method: 'PATCH' });
                        await refreshMe();
                        notify('Default delivery address updated.');
                      }}
                      className="text-[#A16207] dark:text-amber-400 hover:underline"
                    >
                      Set as Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/auth/addresses/${addr.id}`, { method: 'DELETE' });
                      await refreshMe();
                      notify('Address deleted.', 'info');
                    }}
                    className="text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSaveAddress}
            className="lg:col-span-5 bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-3.5 text-xs"
          >
            <h3 className="font-display font-bold text-base text-[#141413] dark:text-white">Add a New Address or ARM Locker</h3>
            <div>
              <label htmlFor="acc-label" className="block font-semibold mb-1">Address Label</label>
              <input
                id="acc-label"
                value={newAddr.label}
                onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 focus:outline-none focus:border-[#A16207]"
              />
            </div>
            <div>
              <label htmlFor="acc-fn" className="block font-semibold mb-1">Recipient Full Name *</label>
              <input
                id="acc-fn"
                required
                value={newAddr.full_name}
                onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 focus:outline-none focus:border-[#A16207]"
              />
            </div>
            <div>
              <label htmlFor="acc-st" className="block font-semibold mb-1">Street Address / Locker Hub *</label>
              <input
                id="acc-st"
                required
                value={newAddr.street}
                onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 focus:outline-none focus:border-[#A16207]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="acc-city" className="block font-semibold mb-1">City *</label>
                <input
                  id="acc-city"
                  required
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 focus:outline-none focus:border-[#A16207]"
                />
              </div>
              <div>
                <label htmlFor="acc-zip" className="block font-semibold mb-1">ZIP / Postal Code *</label>
                <input
                  id="acc-zip"
                  required
                  value={newAddr.zip}
                  onChange={(e) => setNewAddr({ ...newAddr, zip: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 focus:outline-none focus:border-[#A16207]"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 font-semibold pt-1">
              <input
                type="checkbox"
                checked={newAddr.is_locker}
                onChange={(e) => setNewAddr({ ...newAddr, is_locker: e.target.checked })}
                className="accent-[#A16207]"
              />
              <span>Mark as 24/7 ARM Pickup Locker location</span>
            </label>
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs transition-colors"
            >
              Save Address
            </button>
            <div className="flex items-center gap-2 text-[11px] text-[#6B6860] dark:text-zinc-400 pt-1">
              <ShieldCheck className="w-4 h-4 text-[#A16207] dark:text-amber-400 shrink-0" aria-hidden="true" />
              <span>Addresses sync across 1-Click Buy Box &amp; Express Checkout</span>
            </div>
          </form>
        </div>
      )}

      {/* TAB 5: SUBSCRIBE & SAVE RECURRING DELIVERIES */}
      {activeTab === 'subscriptions' && (
        <section className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-xl text-[#141413] dark:text-white flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                <span>Manage Subscribe &amp; Save Deliveries</span>
              </h2>
              <p className="text-xs text-[#6B6860] dark:text-zinc-400 mt-0.5">
                Save 10% automatically on every recurring delivery. Skip, reschedule, or cancel anytime with zero fees.
              </p>
            </div>
            <Link
              to="/catalog?subscribeSave=true"
              className="px-4 py-2 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs transition-colors"
            >
              + Add Eligible Essentials
            </Link>
          </div>

          {subscriptions.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-[#6B6860] dark:text-zinc-400">
                You have no recurring Subscribe &amp; Save deliveries yet.
              </p>
              <Link
                to="/catalog?subscribeSave=true"
                className="inline-block px-5 py-2.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs transition-colors"
              >
                Explore Subscribe &amp; Save
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {subscriptions.map((sub) => (
                <div
                  key={sub.id}
                  className="p-4 sm:p-5 rounded-2xl border border-[#E6E3DC] dark:border-zinc-800 flex flex-col md:flex-row md:items-center gap-4"
                >
                  <img
                    src={sub.image}
                    alt={sub.title}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                    }}
                    className="w-20 h-20 rounded-2xl object-cover bg-[#F0EEE9] dark:bg-zinc-900 shrink-0"
                  />

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-display font-bold uppercase ${
                          sub.status === 'Active'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                            : sub.status === 'Paused'
                            ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                            : 'bg-[#F0EEE9] dark:bg-zinc-800 text-[#6B6860] dark:text-zinc-400'
                        }`}
                      >
                        {sub.status}
                      </span>
                      <span className="text-xs text-[#6B6860] dark:text-zinc-400">
                        Next delivery: <strong className="text-[#141413] dark:text-white tabular-nums">{sub.next_delivery_date}</strong>
                      </span>
                    </div>

                    <Link
                      to={`/product/${sub.slug}`}
                      className="block font-display font-bold text-sm text-[#141413] dark:text-white hover:text-[#A16207] dark:hover:text-amber-400 line-clamp-2"
                    >
                      {sub.title}
                    </Link>

                    <div className="flex items-center gap-2 text-xs">
                      <strong className="font-display font-extrabold text-base text-[#A16207] dark:text-amber-400 tabular-nums">
                        {formatPrice(sub.unit_price)}
                      </strong>
                      <span className="line-through text-[#6B6860]/80 tabular-nums">
                        {formatPrice(sub.standard_price)}
                      </span>
                      <span className="text-[#6B6860] dark:text-zinc-400">• Qty: {sub.quantity}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`Delivery interval for ${sub.title}`}
                      value={sub.interval_label}
                      disabled={sub.status === 'Cancelled'}
                      onChange={async (e) => {
                        const res = await apiFetch<{ message: string }>(`/api/subscriptions/${sub.id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ interval_label: e.target.value }),
                        });
                        await loadExtras();
                        notify(res.message);
                      }}
                      className="px-3 py-2 rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-xs font-semibold text-[#141413] dark:text-white"
                    >
                      <option>Every 2 weeks</option>
                      <option>Every 1 month</option>
                      <option>Every 2 months</option>
                      <option>Every 3 months</option>
                    </select>

                    {sub.status !== 'Cancelled' && (
                      <>
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await apiFetch<{ message: string }>(`/api/subscriptions/${sub.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ skipNext: true }),
                            });
                            await loadExtras();
                            notify(res.message);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F0EEE9] dark:bg-zinc-800 hover:bg-[#E6E3DC] dark:hover:bg-zinc-700 text-[#141413] dark:text-zinc-200 text-xs font-display font-bold transition-colors"
                        >
                          <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Skip Next Delivery</span>
                        </button>

                        <button
                          type="button"
                          onClick={async () => {
                            const nextStatus = sub.status === 'Active' ? 'Paused' : 'Active';
                            const res = await apiFetch<{ message: string }>(`/api/subscriptions/${sub.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ status: nextStatus }),
                            });
                            await loadExtras();
                            notify(res.message, 'info');
                          }}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-[#E6E3DC] dark:border-zinc-700 hover:bg-[#F7F6F2] dark:hover:bg-zinc-800 text-[#141413] dark:text-zinc-200 text-xs font-bold transition-colors"
                        >
                          {sub.status === 'Active' ? (
                            <>
                              <PauseCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Pause</span>
                            </>
                          ) : (
                            <>
                              <PlayCircle className="w-3.5 h-3.5 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                              <span>Resume</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={async () => {
                            const res = await apiFetch<{ message: string }>(`/api/subscriptions/${sub.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ status: 'Cancelled' }),
                            });
                            await loadExtras();
                            notify(res.message, 'info');
                          }}
                          className="px-2.5 py-2 text-xs font-bold text-red-600 hover:underline"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 6: PRICE DROP ALERTS */}
      {activeTab === 'alerts' && (
        <section className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-5">
          <div>
            <h2 className="font-display font-bold text-xl text-[#141413] dark:text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
              <span>Your Target Price Drop Alerts</span>
            </h2>
            <p className="text-xs text-[#6B6860] dark:text-zinc-400 mt-0.5">
              Track target prices across any ARM Store item. We flag alerts immediately when the Buy Box hits your target.
            </p>
          </div>

          {priceAlerts.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-[#6B6860] dark:text-zinc-400">
                No Price Drop Alerts active yet. Open any product page and set a target price under the 90-Day Price History chart.
              </p>
              <Link
                to="/catalog"
                className="inline-block px-5 py-2.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs transition-colors"
              >
                Browse Catalog
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#E6E3DC]/70 dark:divide-zinc-800">
              {priceAlerts.map((al) => {
                const targetReached = al.current_price <= al.target_price;
                return (
                  <div key={al.id} className="py-4 flex flex-col sm:flex-row sm:items-center gap-4">
                    <img
                      src={al.image}
                      alt={al.title}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                      }}
                      className="w-20 h-20 rounded-2xl object-cover bg-[#F0EEE9] dark:bg-zinc-900 shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {targetReached ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-display font-bold">
                            Target Reached!
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FEF9EC] dark:bg-amber-500/20 text-[#A16207] dark:text-amber-300 text-[10px] font-display font-bold">
                            Watching Price
                          </span>
                        )}
                        <span className="text-xs text-[#6B6860]/80">Added {al.created_at.slice(0, 10)}</span>
                      </div>
                      <Link
                        to={`/product/${al.slug}`}
                        className="block font-display font-bold text-sm text-[#141413] dark:text-white hover:text-[#A16207] dark:hover:text-amber-400 line-clamp-2"
                      >
                        {al.title}
                      </Link>
                      <p className="text-xs text-[#6B6860] dark:text-zinc-400 tabular-nums">
                        Target Alert: <strong className="text-[#A16207] dark:text-amber-400">{formatPrice(al.target_price)}</strong> • Current Buy Box:{' '}
                        <strong className="text-[#141413] dark:text-white">{formatPrice(al.current_price)}</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        to={`/product/${al.slug}`}
                        className="px-4 py-2 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs transition-colors"
                      >
                        View Item
                      </Link>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiFetch(`/api/price-alerts/${al.id}`, { method: 'DELETE' });
                          await loadExtras();
                          notify('Price alert removed', 'info');
                        }}
                        aria-label={`Remove alert for ${al.title}`}
                        className="p-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
