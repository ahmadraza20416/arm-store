import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Lock,
  MapPin,
  Truck,
  CreditCard,
  Tag,
  CheckCircle2,
  Leaf,
  Wallet,
  Plus,
  PackageCheck,
  Gift,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Order } from '../types';
import { apiFetch } from '../lib/api';
import { FALLBACK_PRODUCT_SVG } from '../lib/format';

interface DirectBuyPayload {
  product_id: number;
  title: string;
  image: string;
  brand: string;
  quantity: number;
  selected_variant: string;
  is_subscription: boolean;
  subscription_interval: string;
  seller_name: string;
  unit_price_override: number;
}

export function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const isDirectMode = searchParams.get('mode') === 'direct';

  const {
    user,
    isLoadingAuth,
    addresses,
    cart,
    formatPrice,
    loginDemo,
    refreshMe,
    notify,
  } = useStore();

  const [directItem, setDirectItem] = useState<DirectBuyPayload | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    full_name: '',
    phone: '+1 (206) 555-0144',
    street: '',
    city: 'Seattle',
    state: 'WA',
    zip: '98101',
    is_locker: false,
  });

  const [deliverySpeed, setDeliverySpeed] = useState('ARM Prime Overnight');
  const [paymentMethod, setPaymentMethod] = useState('Visa •••• 4242');
  const [useWallet, setUseWallet] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    description: string;
    discountAmount: number;
  } | null>(null);
  const [placing, setPlacing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [giftOptions, setGiftOptions] = useState<{ isGift: boolean; giftNote: string }>({
    isGift: false,
    giftNote: '',
  });

  useEffect(() => {
    try {
      const rawGift = sessionStorage.getItem('arm_gift_options');
      if (rawGift) setGiftOptions(JSON.parse(rawGift));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (isDirectMode) {
      try {
        const raw = sessionStorage.getItem('arm_direct_buy');
        if (raw) setDirectItem(JSON.parse(raw));
      } catch {
        setDirectItem(null);
      }
    }
  }, [isDirectMode]);

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      const def = addresses.find((a) => Boolean(a.is_default)) || addresses[0];
      setSelectedAddressId(def.id);
    }
  }, [addresses, selectedAddressId]);

  if (isLoadingAuth) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-4">
        <div className="h-12 rounded-2xl bg-[#E6E3DC] dark:bg-zinc-800 animate-pulse" />
        <div className="h-72 rounded-3xl bg-[#E6E3DC] dark:bg-zinc-800 animate-pulse" />
      </div>
    );
  }

  // Prompt instant sign-in if guest tries checkout
  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-8 text-center space-y-5 shadow-md">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FEF9EC] dark:bg-amber-500/20 text-[#A16207] dark:text-amber-400 flex items-center justify-center">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-display font-bold text-2xl text-[#141413] dark:text-white">Sign in to Complete Checkout</h1>
          <p className="text-sm text-[#6B6860] dark:text-zinc-400">
            Your bag items are preserved and will automatically merge into your account upon sign-in.
          </p>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => loginDemo('shopper')}
              className="w-full py-3 px-5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-sm transition-colors"
            >
              1-Click Demo Sign-In (Alex Mercer — ARM Prime)
            </button>
            <Link
              to="/auth"
              className="block w-full py-3 px-5 rounded-full border border-[#E6E3DC] dark:border-zinc-700 hover:bg-[#F7F6F2] dark:hover:bg-zinc-800 text-[#141413] dark:text-white font-display font-bold text-sm transition-colors"
            >
              Sign In or Create Your Own Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (completedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white dark:bg-[#121216] rounded-3xl border border-emerald-200 dark:border-emerald-900 p-8 space-y-6 shadow-lg">
          <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400">
            <PackageCheck className="w-10 h-10 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-xs font-display font-bold uppercase tracking-wider">Order Confirmed</p>
              <h1 className="font-display font-bold text-3xl text-[#141413] dark:text-white">
                Thank you, {user.name.split(' ')[0]}! Your package is being prepared.
              </h1>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F7F6F2] dark:bg-zinc-900/70 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-[#6B6860]/80 font-semibold">Order Number</p>
              <p className="font-display font-bold text-sm text-[#141413] dark:text-white mt-0.5 tabular-nums">{completedOrder.order_number}</p>
            </div>
            <div>
              <p className="text-[#6B6860]/80 font-semibold">Tracking ID</p>
              <p className="font-display font-bold text-sm text-[#141413] dark:text-white mt-0.5 tabular-nums">{completedOrder.tracking_number}</p>
            </div>
            <div>
              <p className="text-[#6B6860]/80 font-semibold">Estimated Arrival</p>
              <p className="font-display font-bold text-sm text-[#A16207] dark:text-amber-400 mt-0.5">
                {completedOrder.estimated_delivery}
              </p>
            </div>
            <div>
              <p className="text-[#6B6860]/80 font-semibold">Total Charged</p>
              <p className="font-display font-bold text-sm text-[#141413] dark:text-white mt-0.5 tabular-nums">
                {formatPrice(completedOrder.total)}
                {completedOrder.wallet_used > 0 && (
                  <span className="text-emerald-600 dark:text-emerald-400 ml-1">
                    (+{formatPrice(completedOrder.wallet_used)} Wallet)
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/orders"
              className="px-6 py-3 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-sm transition-colors"
            >
              Track Package Live (5-Stage Pipeline)
            </Link>
            <Link
              to="/"
              className="px-6 py-3 rounded-full bg-[#F0EEE9] dark:bg-zinc-800 hover:bg-[#E6E3DC] dark:hover:bg-zinc-700 text-[#141413] dark:text-white font-display font-bold text-sm transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isPrime = Boolean(user.is_prime);

  const checkoutLines =
    isDirectMode && directItem
      ? [
          {
            key: `direct-${directItem.product_id}`,
            title: directItem.title,
            image: directItem.image,
            quantity: directItem.quantity,
            variant: directItem.selected_variant,
            unitPrice: directItem.is_subscription
              ? Number((directItem.unit_price_override * 0.9).toFixed(2))
              : directItem.unit_price_override,
            isSub: directItem.is_subscription,
          },
        ]
      : cart.activeItems
          .filter((i) => i.selected)
          .map((i) => ({
            key: `cart-${i.id}`,
            title: i.title,
            image: i.image,
            quantity: i.quantity,
            variant: i.selected_variant,
            unitPrice: i.effective_unit_price,
            isSub: i.is_subscription,
          }));

  if (checkoutLines.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-8 text-center space-y-4 shadow-md">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FEF9EC] dark:bg-amber-500/20 text-[#A16207] dark:text-amber-400 flex items-center justify-center">
            <PackageCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-display font-bold text-2xl text-[#141413] dark:text-white">No Items Selected for Checkout</h1>
          <p className="text-sm text-[#6B6860] dark:text-zinc-400">
            Select items in your shopping bag, use 1-Click Buy Now on any product page, or view your recently placed orders.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/cart"
              className="px-5 py-2.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-sm transition-colors"
            >
              Go to Bag
            </Link>
            <Link
              to="/orders"
              className="px-5 py-2.5 rounded-full bg-[#F0EEE9] dark:bg-zinc-800 hover:bg-[#E6E3DC] dark:hover:bg-zinc-700 text-[#141413] dark:text-white font-display font-bold text-sm transition-colors"
            >
              View Your Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const subtotal = Number(
    checkoutLines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0).toFixed(2)
  );
  const shippingFee =
    deliverySpeed === 'ARM Prime Overnight'
      ? isPrime
        ? 0
        : 12.99
      : deliverySpeed === 'ARM Day Consolidated'
      ? 0
      : isPrime || subtotal >= 35
      ? 0
      : 6.99;

  const ecoBonus = deliverySpeed === 'ARM Day Consolidated' && subtotal > 3 ? 3 : 0;
  const couponDiscount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const totalDiscount = Number((couponDiscount + ecoBonus).toFixed(2));
  const taxable = Math.max(0, subtotal - totalDiscount);
  const tax = Number((taxable * 0.08).toFixed(2));
  const preWalletTotal = Number((taxable + shippingFee + tax).toFixed(2));
  const walletApplied = useWallet ? Math.min(user.wallet_balance, preWalletTotal) : 0;
  const finalTotal = Number((preWalletTotal - walletApplied).toFixed(2));

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{
        coupon: { code: string; description: string; discountAmount: number };
      }>('/api/cart/coupon', {
        method: 'POST',
        body: JSON.stringify({ code: couponInput, subtotalOverride: subtotal }),
      });
      setAppliedCoupon(res.coupon);
      notify(`Applied ${res.coupon.code}: Saved ${formatPrice(res.coupon.discountAmount)}!`);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ addresses: { id: number }[] }>('/api/auth/addresses', {
        method: 'POST',
        body: JSON.stringify({ ...newAddr, is_default: true }),
      });
      await refreshMe();
      if (res.addresses[0]) setSelectedAddressId(res.addresses[0].id);
      setShowNewAddress(false);
      notify('Delivery address saved!');
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const handlePlaceOrder = async () => {
    if (checkoutLines.length === 0) return;
    setPlacing(true);
    try {
      const res = await apiFetch<{ order: Order }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          addressId: selectedAddressId,
          deliverySpeed,
          paymentMethod,
          couponCode: appliedCoupon?.code,
          useWallet,
          directItem: isDirectMode && directItem ? directItem : undefined,
        }),
      });
      sessionStorage.removeItem('arm_direct_buy');
      sessionStorage.removeItem('arm_gift_options');
      await refreshMe();
      setCompletedOrder(res.order);
      notify('Order placed! Dispatching via ARM Fulfillment.');
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Secure Checkout Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E6E3DC] dark:border-zinc-800">
        <h1 className="font-display font-bold text-3xl text-[#141413] dark:text-white flex items-center gap-2.5">
          <Lock className="w-5 h-5 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
          <span>Secure Express Checkout ({checkoutLines.length} items)</span>
        </h1>
        <span className="text-xs font-semibold text-[#6B6860] dark:text-zinc-400">256-Bit TLS Protected</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Steps (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* STEP 1: SHIPPING ADDRESS OR ARM LOCKER */}
          <section className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#141413] dark:text-white flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <MapPin className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                <span>Delivery Address or ARM Locker Pickup</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowNewAddress((s) => !s)}
                className="inline-flex items-center gap-1 text-xs font-display font-bold text-[#A16207] dark:text-amber-400 hover:underline"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add address / Locker</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {addresses.map((addr) => {
                const active = selectedAddressId === addr.id;
                return (
                  <label
                    key={addr.id}
                    className={`p-3.5 rounded-2xl border text-xs cursor-pointer transition-all ${
                      active
                        ? 'border-[#A16207] bg-[#FEF9EC]/70 dark:bg-amber-500/10 ring-1 ring-[#A16207]'
                        : 'border-[#E6E3DC] dark:border-zinc-800 hover:border-[#A16207]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-[#141413] dark:text-white">
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="shipAddr"
                          checked={active}
                          onChange={() => setSelectedAddressId(addr.id)}
                          className="accent-[#A16207]"
                        />
                        {addr.label}
                      </span>
                      {Boolean(addr.is_locker) && (
                        <span className="px-2 py-0.5 rounded-full bg-[#FEF9EC] dark:bg-amber-500/20 text-[#A16207] dark:text-amber-300 text-[10px]">
                          ARM Locker
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 font-semibold text-[#141413] dark:text-zinc-200">{addr.full_name}</p>
                    <p className="text-[#6B6860] dark:text-zinc-400">
                      {addr.street}, {addr.city}, {addr.state} {addr.zip}
                    </p>
                  </label>
                );
              })}
            </div>

            {showNewAddress && (
              <form
                onSubmit={handleAddAddress}
                className="p-4 rounded-2xl bg-[#F7F6F2] dark:bg-zinc-900/60 border border-[#E6E3DC] dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"
              >
                <div>
                  <label htmlFor="na-name" className="block font-semibold mb-1">Full Name *</label>
                  <input
                    id="na-name"
                    required
                    value={newAddr.full_name}
                    onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })}
                    placeholder="Alex Mercer"
                    className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-white dark:bg-[#121216] focus:outline-none focus:border-[#A16207]"
                  />
                </div>
                <div>
                  <label htmlFor="na-label" className="block font-semibold mb-1">Label</label>
                  <input
                    id="na-label"
                    value={newAddr.label}
                    onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                    placeholder="Home / Studio / ARM Locker"
                    className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-white dark:bg-[#121216] focus:outline-none focus:border-[#A16207]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="na-street" className="block font-semibold mb-1">Street Address or Locker Hub *</label>
                  <input
                    id="na-street"
                    required
                    value={newAddr.street}
                    onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                    placeholder="2100 Westlake Ave"
                    className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-white dark:bg-[#121216] focus:outline-none focus:border-[#A16207]"
                  />
                </div>
                <div>
                  <label htmlFor="na-city" className="block font-semibold mb-1">City *</label>
                  <input
                    id="na-city"
                    required
                    value={newAddr.city}
                    onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-white dark:bg-[#121216] focus:outline-none focus:border-[#A16207]"
                  />
                </div>
                <div>
                  <label htmlFor="na-zip" className="block font-semibold mb-1">ZIP / Postal Code *</label>
                  <input
                    id="na-zip"
                    required
                    value={newAddr.zip}
                    onChange={(e) => setNewAddr({ ...newAddr, zip: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-white dark:bg-[#121216] focus:outline-none focus:border-[#A16207]"
                  />
                </div>
                <label className="sm:col-span-2 flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={newAddr.is_locker}
                    onChange={(e) => setNewAddr({ ...newAddr, is_locker: e.target.checked })}
                    className="accent-[#A16207]"
                  />
                  <span>This is an ARM Self-Service Pickup Locker</span>
                </label>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold transition-colors"
                  >
                    Save &amp; Use This Address
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* STEP 2: DELIVERY SPEED & ARM DAY */}
          <section className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#141413] dark:text-white flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-bold flex items-center justify-center">
                2
              </span>
              <Truck className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
              <span>Choose Delivery Speed</span>
            </h2>

            <div className="space-y-2.5 text-xs sm:text-sm">
              {[
                {
                  id: 'ARM Prime Overnight',
                  title: 'ARM Prime Overnight Morning Delivery (Tomorrow by 10 AM)',
                  cost: isPrime ? 'FREE with ARM Prime' : formatPrice(12.99),
                  badge: 'FASTEST',
                },
                {
                  id: 'Standard Shipping',
                  title: 'Standard Tracked Ground Shipping (3–4 Business Days)',
                  cost: isPrime || subtotal >= 35 ? 'FREE' : formatPrice(6.99),
                },
                {
                  id: 'ARM Day Consolidated',
                  title: 'ARM Day Weekly Eco Delivery (Fewer boxes + Instant $3.00 Green Discount)',
                  cost: 'FREE + Save $3.00',
                  eco: true,
                },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    deliverySpeed === opt.id
                      ? 'border-[#A16207] bg-[#FEF9EC]/70 dark:bg-amber-500/10 ring-1 ring-[#A16207]'
                      : 'border-[#E6E3DC] dark:border-zinc-800 hover:border-[#D4CEC2]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      name="speed"
                      checked={deliverySpeed === opt.id}
                      onChange={() => setDeliverySpeed(opt.id)}
                      className="accent-[#A16207]"
                    />
                    <span className="font-semibold text-[#141413] dark:text-white">{opt.title}</span>
                    {opt.eco && <Leaf className="w-4 h-4 text-emerald-600" aria-hidden="true" />}
                  </span>
                  <strong className="text-[#A16207] dark:text-amber-400 shrink-0 tabular-nums">
                    {opt.cost}
                  </strong>
                </label>
              ))}
            </div>
          </section>

          {/* STEP 3: PAYMENT, WALLET & PROMO VOUCHERS */}
          <section className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-5">
            <h2 className="font-display font-bold text-lg text-[#141413] dark:text-white flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-bold flex items-center justify-center">
                3
              </span>
              <CreditCard className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
              <span>Payment Method, Wallet &amp; Promo Codes</span>
            </h2>

            {/* ARM Pay Wallet Balance Toggle */}
            {user.wallet_balance > 0 && (
              <label className="flex items-center justify-between p-4 rounded-2xl bg-[#FEF9EC] dark:bg-amber-500/10 border border-[#F3E1B0] dark:border-amber-500/30 cursor-pointer">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={useWallet}
                    onChange={(e) => setUseWallet(e.target.checked)}
                    className="w-4 h-4 accent-[#A16207]"
                  />
                  <Wallet className="w-5 h-5 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
                  <div className="text-xs">
                    <p className="font-display font-bold text-sm text-[#141413] dark:text-white">
                      Use your {formatPrice(user.wallet_balance)} ARM Pay &amp; Gift Card Balance
                    </p>
                    <p className="text-[#6B6860] dark:text-zinc-400">
                      Deducts directly from your available account wallet
                    </p>
                  </div>
                </div>
              </label>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {['Visa •••• 4242', 'Mastercard •••• 8819', 'Pay on Delivery (Cash/Card)'].map((pm) => (
                <label
                  key={pm}
                  className={`p-3.5 rounded-2xl border font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                    paymentMethod === pm
                      ? 'border-[#A16207] bg-[#FEF9EC]/70 dark:bg-amber-500/10 text-[#141413] dark:text-white'
                      : 'border-[#E6E3DC] dark:border-zinc-800 text-[#141413]/85 dark:text-zinc-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="pm"
                    checked={paymentMethod === pm}
                    onChange={() => setPaymentMethod(pm)}
                    className="accent-[#A16207]"
                  />
                  <span>{pm}</span>
                </label>
              ))}
            </div>

            {/* Promo Code Form */}
            <form onSubmit={handleApplyCoupon} className="pt-2 space-y-2">
              <label htmlFor="promo-code" className="block text-xs font-display font-bold text-[#6B6860] dark:text-zinc-400">
                Gift Cards &amp; Promotional Codes (Try ARM10, WELCOME15, PRIME20, or SILICON50)
              </label>
              <div className="flex gap-2 max-w-md">
                <input
                  id="promo-code"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter promo code"
                  className="flex-1 px-4 py-2 rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-xs font-bold uppercase text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
                />
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#141413] dark:bg-zinc-800 hover:bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950 font-display font-bold text-xs transition-colors"
                >
                  Apply
                </button>
              </div>
              {appliedCoupon && (
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {appliedCoupon.code} active — saving {formatPrice(appliedCoupon.discountAmount)}!
                  </span>
                </p>
              )}
            </form>
          </section>

          {/* ITEMS REVIEW */}
          <section className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base text-[#141413] dark:text-white">Review Items &amp; Dispatch</h2>
              {giftOptions.isGift && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF9EC] dark:bg-amber-500/15 border border-[#F3E1B0] dark:border-amber-500/30 text-[#A16207] dark:text-amber-300 text-xs font-semibold">
                  <Gift className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Gift Order Included</span>
                </span>
              )}
            </div>
            {giftOptions.isGift && giftOptions.giftNote.trim() && (
              <p className="p-3 rounded-2xl bg-[#F7F6F2] dark:bg-zinc-900 border border-[#E6E3DC] dark:border-zinc-800 text-xs text-[#6B6860] dark:text-zinc-300">
                <strong className="text-[#141413] dark:text-white">Gift Message:</strong> &ldquo;{giftOptions.giftNote.trim()}&rdquo;
              </p>
            )}
            <div className="divide-y divide-[#E6E3DC]/70 dark:divide-zinc-800">
              {checkoutLines.map((line) => (
                <div key={line.key} className="py-3 flex items-center gap-3.5 text-xs">
                  <img
                    src={line.image}
                    alt={line.title}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                    }}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#F0EEE9] dark:bg-zinc-900"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-semibold text-sm text-[#141413] dark:text-white truncate">{line.title}</p>
                    <p className="text-[#6B6860] dark:text-zinc-400">
                      Qty: {line.quantity} {line.variant ? `• ${line.variant}` : ''}{' '}
                      {line.isSub ? '• Subscribe & Save (-10%)' : ''}
                    </p>
                  </div>
                  <span className="font-display font-bold text-sm text-[#141413] dark:text-white tabular-nums">
                    {formatPrice(line.unitPrice * line.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Order Total & Place Order Box (4 cols) */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-4 lg:sticky lg:top-28 shadow-sm">
          <button
            type="button"
            disabled={placing || checkoutLines.length === 0}
            onClick={handlePlaceOrder}
            className="w-full min-h-[48px] py-3 px-5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 disabled:opacity-50 text-white font-display font-bold text-sm shadow-sm transition-all"
          >
            {placing ? 'Authorizing Order...' : 'Place Your ARM Order'}
          </button>

          <p className="text-[11px] text-center text-[#6B6860] dark:text-zinc-400 leading-relaxed">
            By placing your order, you are protected by ARM Store&apos;s 30-Day A-to-Z Money-Back Guarantee.
          </p>

          <div className="pt-3 border-t border-[#E6E3DC]/70 dark:border-zinc-800 space-y-2 text-xs">
            <h3 className="font-display font-bold text-sm text-[#141413] dark:text-white mb-2">Order Summary</h3>
            <div className="flex justify-between">
              <span className="text-[#6B6860] dark:text-zinc-400">Items ({checkoutLines.length}):</span>
              <span className="tabular-nums font-medium text-[#141413] dark:text-white">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6860] dark:text-zinc-400">Shipping &amp; handling:</span>
              <span className="tabular-nums font-medium text-[#141413] dark:text-white">
                {shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}
              </span>
            </div>
            {totalDiscount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                <span>Promotions &amp; Eco Savings:</span>
                <span className="tabular-nums">−{formatPrice(totalDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#6B6860] dark:text-zinc-400">Estimated tax (8%):</span>
              <span className="tabular-nums font-medium text-[#141413] dark:text-white">{formatPrice(tax)}</span>
            </div>
            {walletApplied > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                <span>ARM Pay Wallet applied:</span>
                <span className="tabular-nums">−{formatPrice(walletApplied)}</span>
              </div>
            )}
            <div className="pt-3 border-t border-[#E6E3DC] dark:border-zinc-800 flex justify-between items-baseline">
              <span className="font-display font-bold text-base text-[#A16207] dark:text-amber-400">
                Order Total:
              </span>
              <span className="font-display font-extrabold text-xl text-[#A16207] dark:text-amber-400 tabular-nums">
                {formatPrice(finalTotal)}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[#FEF9EC] dark:bg-amber-500/10 flex items-center gap-2 text-xs text-[#A16207] dark:text-amber-300 font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Instant live tracking number generated upon confirmation</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
