import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  Address,
  CartItem,
  CartState,
  CurrencyCode,
  Product,
  User,
} from '../types';
import { apiFetch, getAuthToken, setAuthToken } from '../lib/api';
import { formatCurrency } from '../lib/format';

export interface CatalogMeta {
  categories: { category: string; count: number; sample_image: string; starting_price: number }[];
  subcategories: { category: string; subcategory: string }[];
  brands: { brand: string; count: number }[];
  priceStats: { min_price: number; max_price: number };
  coupons: { code: string; description: string; min_order: number; prime_only: number }[];
}

interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface AddToCartInput {
  product: Product;
  quantity?: number;
  is_subscription?: boolean;
  subscription_interval?: string;
  selected_variant?: string;
  seller_name?: string;
  unit_price_override?: number;
}

interface StoreContextValue {
  user: User | null;
  addresses: Address[];
  availableGiftCards: { code: string; amount: number }[];
  isLoadingAuth: boolean;
  meta: CatalogMeta | null;
  cart: CartState;
  wishlistIds: Set<number>;
  compareList: Product[];
  isCompareModalOpen: boolean;
  setCompareModalOpen: (open: boolean) => void;
  recentlyViewedIds: number[];
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  formatPrice: (usd: number) => string;
  deliveryLocation: { city: string; zip: string };
  updateLocation: (city: string, zip: string) => Promise<void>;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  assistOpen: boolean;
  setAssistOpen: (open: boolean) => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  currentViewedProductId: number | null;
  setCurrentViewedProductId: (id: number | null) => void;
  notify: (message: string, tone?: 'success' | 'error' | 'info') => void;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginDemo: (persona: 'shopper' | 'admin') => Promise<User>;
  logout: () => void;
  refreshMe: () => Promise<void>;
  refreshCart: () => Promise<void>;
  addToCart: (input: AddToCartInput) => Promise<void>;
  addBundleToCart: (products: Product[]) => Promise<void>;
  updateCartItem: (
    itemId: number,
    patch: Partial<Pick<CartItem, 'quantity' | 'selected' | 'saved_for_later' | 'is_subscription' | 'subscription_interval'>>
  ) => Promise<void>;
  removeCartItem: (itemId: number) => Promise<void>;
  selectAllCart: (selected: boolean) => Promise<void>;
  toggleWishlist: (product: Product) => Promise<void>;
  toggleCompare: (product: Product) => void;
  clearCompare: () => void;
  recordView: (productId: number) => void;
}

const EMPTY_CART: CartState = {
  activeItems: [],
  savedItems: [],
  summary: {
    totalCartQuantity: 0,
    selectedItemCount: 0,
    subtotal: 0,
    subscriptionSavings: 0,
    shippingFee: 0,
    freeShippingThreshold: 35,
    amountToFreeShipping: 35,
  },
};

function computeGuestCart(items: CartItem[]): CartState {
  const activeItems = items.filter((i) => !i.saved_for_later);
  const savedItems = items.filter((i) => i.saved_for_later);
  let totalCartQuantity = 0;
  let selectedItemCount = 0;
  let subtotal = 0;
  let subscriptionSavings = 0;

  for (const item of activeItems) {
    const effective = item.is_subscription ? Number((item.base_price * 0.9).toFixed(2)) : item.base_price;
    item.effective_unit_price = effective;
    totalCartQuantity += item.quantity;
    if (item.selected) {
      selectedItemCount += item.quantity;
      subtotal += effective * item.quantity;
      if (item.is_subscription) {
        subscriptionSavings += (item.base_price - effective) * item.quantity;
      }
    }
  }
  subtotal = Number(subtotal.toFixed(2));
  subscriptionSavings = Number(subscriptionSavings.toFixed(2));
  const shippingFee = subtotal === 0 ? 0 : subtotal >= 35 ? 0 : 6.99;

  return {
    activeItems,
    savedItems,
    summary: {
      totalCartQuantity,
      selectedItemCount,
      subtotal,
      subscriptionSavings,
      shippingFee,
      freeShippingThreshold: 35,
      amountToFreeShipping: Math.max(0, Number((35 - subtotal).toFixed(2))),
    },
  };
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [availableGiftCards, setAvailableGiftCards] = useState<{ code: string; amount: number }[]>([]);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [meta, setMeta] = useState<CatalogMeta | null>(null);
  const [cart, setCart] = useState<CartState>(() => {
    try {
      const raw = localStorage.getItem('arm_guest_cart');
      return raw ? computeGuestCart(JSON.parse(raw)) : EMPTY_CART;
    } catch {
      return EMPTY_CART;
    }
  });
  const [wishlistIds, setWishlistIds] = useState<Set<number>>(new Set());
  const [compareList, setCompareList] = useState<Product[]>([]);
  const [isCompareModalOpen, setCompareModalOpen] = useState(false);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('arm_recent_views') || '[]');
    } catch {
      return [];
    }
  });
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    return (localStorage.getItem('arm_currency') as CurrencyCode) || 'USD';
  });
  const [deliveryLocation, setDeliveryLocation] = useState<{ city: string; zip: string }>(() => {
    try {
      return JSON.parse(localStorage.getItem('arm_location') || '{"city":"Seattle","zip":"98101"}');
    } catch {
      return { city: 'Seattle', zip: '98101' };
    }
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return localStorage.getItem('arm_theme') === 'dark' ? 'dark' : 'light';
  });
  const [assistOpen, setAssistOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [currentViewedProductId, setCurrentViewedProductId] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((message: string, tone: 'success' | 'error' | 'info' = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('arm_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setCurrency = useCallback((c: CurrencyCode) => {
    setCurrencyState(c);
    localStorage.setItem('arm_currency', c);
  }, []);

  const formatPrice = useCallback((usd: number) => formatCurrency(usd, currency), [currency]);

  const refreshCart = useCallback(async () => {
    if (!getAuthToken()) return;
    try {
      const data = await apiFetch<CartState>('/api/cart');
      setCart(data);
    } catch {
      // ignore
    }
  }, []);

  const refreshWishlists = useCallback(async () => {
    if (!getAuthToken()) {
      setWishlistIds(new Set());
      return;
    }
    try {
      const data = await apiFetch<{ wishlists: { items: { id: number }[] }[] }>('/api/wishlists');
      const ids = new Set<number>();
      for (const wl of data.wishlists) {
        for (const it of wl.items) ids.add(it.id);
      }
      setWishlistIds(ids);
    } catch {
      // ignore
    }
  }, []);

  const refreshMe = useCallback(async () => {
    if (!getAuthToken()) {
      setUser(null);
      setAddresses([]);
      setIsLoadingAuth(false);
      return;
    }
    try {
      const data = await apiFetch<{
        user: User;
        addresses: Address[];
        availableGiftCards: { code: string; amount: number }[];
      }>('/api/auth/me');
      setUser(data.user);
      setAddresses(data.addresses);
      setAvailableGiftCards(data.availableGiftCards || []);
      setDeliveryLocation({ city: data.user.default_city, zip: data.user.default_zip });
      await Promise.all([refreshCart(), refreshWishlists()]);
    } catch {
      setAuthToken(null);
      setUser(null);
    } finally {
      setIsLoadingAuth(false);
    }
  }, [refreshCart, refreshWishlists]);

  useEffect(() => {
    apiFetch<CatalogMeta>('/api/products/meta')
      .then(setMeta)
      .catch(() => {});
    refreshMe();
  }, [refreshMe]);

  const syncGuestCartToServer = async () => {
    try {
      const raw = localStorage.getItem('arm_guest_cart');
      if (!raw) return;
      const guestItems = JSON.parse(raw) as CartItem[];
      if (guestItems.length > 0) {
        await apiFetch('/api/cart', {
          method: 'POST',
          body: JSON.stringify({
            items: guestItems.map((g) => ({
              product_id: g.product_id,
              quantity: g.quantity,
              is_subscription: g.is_subscription,
              subscription_interval: g.subscription_interval,
              selected_variant: g.selected_variant,
              seller_name: g.seller_name,
              unit_price_override: g.base_price,
            })),
          }),
        });
      }
      localStorage.removeItem('arm_guest_cart');
    } catch {
      // ignore
    }
  };

  const login = async (email: string, password: string) => {
    const res = await apiFetch<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.token);
    await syncGuestCartToServer();
    await refreshMe();
    notify(`Welcome back, ${res.user.name}!`);
    return res.user;
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await apiFetch<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    setAuthToken(res.token);
    await syncGuestCartToServer();
    await refreshMe();
    notify(`Account created! Enjoy a $25 welcome credit in your ARM Wallet.`);
  };

  const loginDemo = async (persona: 'shopper' | 'admin') => {
    const res = await apiFetch<{ token: string; user: User }>('/api/auth/demo', {
      method: 'POST',
      body: JSON.stringify({ persona }),
    });
    setAuthToken(res.token);
    await syncGuestCartToServer();
    await refreshMe();
    notify(
      persona === 'admin'
        ? `Signed in as ${res.user.name} — Seller Central unlocked.`
        : `Signed in as ${res.user.name} (ARM Prime Annual Member).`
    );
    return res.user;
  };

  const logout = () => {
    setAuthToken(null);
    setUser(null);
    setAddresses([]);
    setWishlistIds(new Set());
    setCart(EMPTY_CART);
    localStorage.removeItem('arm_guest_cart');
    notify('Signed out of ARM Store.', 'info');
  };

  const saveGuestItems = (items: CartItem[]) => {
    localStorage.setItem('arm_guest_cart', JSON.stringify(items));
    setCart(computeGuestCart(items));
  };

  const addToCart = async ({
    product,
    quantity = 1,
    is_subscription = false,
    subscription_interval = 'Every 1 month',
    selected_variant = '',
    seller_name,
    unit_price_override,
  }: AddToCartInput) => {
    const resolvedVariant =
      selected_variant || product.variants.map((v) => v.options[0]).filter(Boolean).join(' / ');
    const resolvedSeller = seller_name || product.seller_name;
    const basePrice = typeof unit_price_override === 'number' ? unit_price_override : product.price;

    if (user) {
      const updated = await apiFetch<CartState>('/api/cart', {
        method: 'POST',
        body: JSON.stringify({
          product_id: product.id,
          quantity,
          is_subscription,
          subscription_interval,
          selected_variant: resolvedVariant,
          seller_name: resolvedSeller,
          unit_price_override: basePrice,
        }),
      });
      setCart(updated);
    } else {
      const all = [...cart.activeItems, ...cart.savedItems];
      const existing = all.find(
        (i) =>
          i.product_id === product.id &&
          !i.saved_for_later &&
          i.is_subscription === is_subscription &&
          i.selected_variant === resolvedVariant &&
          i.seller_name === resolvedSeller
      );
      if (existing) {
        existing.quantity = Math.min(product.stock, existing.quantity + quantity);
        existing.selected = true;
      } else {
        all.unshift({
          id: Date.now() + Math.floor(Math.random() * 1000),
          product_id: product.id,
          slug: product.slug,
          title: product.title,
          brand: product.brand,
          image: product.image,
          stock: product.stock,
          is_prime: product.is_prime,
          subscribe_save_eligible: product.subscribe_save_eligible,
          base_price: basePrice,
          effective_unit_price: is_subscription ? Number((basePrice * 0.9).toFixed(2)) : basePrice,
          original_price: product.original_price,
          quantity,
          selected: true,
          saved_for_later: false,
          is_subscription,
          subscription_interval,
          selected_variant: resolvedVariant,
          seller_name: resolvedSeller,
        });
      }
      saveGuestItems(all);
    }
    notify(`Added "${product.title.split('—')[0].trim()}" to Bag`);
    if (window.location.pathname !== '/cart') {
      setCartDrawerOpen(true);
    }
  };

  const addBundleToCart = async (products: Product[]) => {
    if (products.length === 0) return;
    if (user) {
      const updated = await apiFetch<CartState>('/api/cart', {
        method: 'POST',
        body: JSON.stringify({
          items: products.map((p) => ({
            product_id: p.id,
            quantity: 1,
          })),
        }),
      });
      setCart(updated);
    } else {
      const all = [...cart.activeItems, ...cart.savedItems];
      for (const p of products) {
        const variant = p.variants.map((v) => v.options[0]).filter(Boolean).join(' / ');
        const found = all.find((i) => i.product_id === p.id && !i.saved_for_later);
        if (found) {
          found.quantity += 1;
        } else {
          all.unshift({
            id: Date.now() + Math.floor(Math.random() * 10000),
            product_id: p.id,
            slug: p.slug,
            title: p.title,
            brand: p.brand,
            image: p.image,
            stock: p.stock,
            is_prime: p.is_prime,
            subscribe_save_eligible: p.subscribe_save_eligible,
            base_price: p.price,
            effective_unit_price: p.price,
            original_price: p.original_price,
            quantity: 1,
            selected: true,
            saved_for_later: false,
            is_subscription: false,
            subscription_interval: 'Every 1 month',
            selected_variant: variant,
            seller_name: p.seller_name,
          });
        }
      }
      saveGuestItems(all);
    }
    notify(`Added ${products.length}-item bundle to your ARM Cart!`);
  };

  const updateCartItem = async (
    itemId: number,
    patch: Partial<Pick<CartItem, 'quantity' | 'selected' | 'saved_for_later' | 'is_subscription' | 'subscription_interval'>>
  ) => {
    if (user) {
      const updated = await apiFetch<CartState>(`/api/cart/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      setCart(updated);
    } else {
      let all = [...cart.activeItems, ...cart.savedItems];
      if (typeof patch.quantity === 'number' && patch.quantity <= 0) {
        all = all.filter((i) => i.id !== itemId);
      } else {
        all = all.map((i) => (i.id === itemId ? { ...i, ...patch } : i));
      }
      saveGuestItems(all);
    }
  };

  const removeCartItem = async (itemId: number) => {
    if (user) {
      const updated = await apiFetch<CartState>(`/api/cart/${itemId}`, { method: 'DELETE' });
      setCart(updated);
    } else {
      const all = [...cart.activeItems, ...cart.savedItems].filter((i) => i.id !== itemId);
      saveGuestItems(all);
    }
    notify('Item removed from cart', 'info');
  };

  const selectAllCart = async (selected: boolean) => {
    if (user) {
      const updated = await apiFetch<CartState>('/api/cart/select-all', {
        method: 'POST',
        body: JSON.stringify({ selected }),
      });
      setCart(updated);
    } else {
      const all = [
        ...cart.activeItems.map((i) => ({ ...i, selected })),
        ...cart.savedItems,
      ];
      saveGuestItems(all);
    }
  };

  const toggleWishlist = async (product: Product) => {
    if (!user) {
      notify('Sign in (or use 1-Click Demo Login) to save items to your Wishlists.', 'info');
      return;
    }
    const res = await apiFetch<{ added: boolean; listName: string }>('/api/wishlists/toggle', {
      method: 'POST',
      body: JSON.stringify({ productId: product.id }),
    });
    await refreshWishlists();
    notify(res.added ? `Saved to "${res.listName}"` : `Removed from "${res.listName}"`, 'info');
  };

  const toggleCompare = (product: Product) => {
    setCompareList((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.filter((p) => p.id !== product.id);
      }
      if (prev.length >= 4) {
        notify('You can compare up to 4 products side-by-side.', 'info');
        return prev;
      }
      notify(`Added "${product.title.split('—')[0].trim()}" to Compare Tray`, 'info');
      return [...prev, product];
    });
  };

  const clearCompare = () => setCompareList([]);

  const recordView = useCallback((productId: number) => {
    setRecentlyViewedIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 10);
      localStorage.setItem('arm_recent_views', JSON.stringify(next));
      return next;
    });
  }, []);

  const updateLocation = async (city: string, zip: string) => {
    setDeliveryLocation({ city, zip });
    localStorage.setItem('arm_location', JSON.stringify({ city, zip }));
    if (user) {
      try {
        const res = await apiFetch<{ user: User }>('/api/auth/location', {
          method: 'PATCH',
          body: JSON.stringify({ city, zip }),
        });
        setUser(res.user);
      } catch {
        // ignore
      }
    }
    notify(`Delivery location updated to ${city} ${zip}`);
  };

  return (
    <StoreContext.Provider
      value={{
        user,
        addresses,
        availableGiftCards,
        isLoadingAuth,
        meta,
        cart,
        wishlistIds,
        compareList,
        isCompareModalOpen,
        setCompareModalOpen,
        recentlyViewedIds,
        currency,
        setCurrency,
        formatPrice,
        deliveryLocation,
        updateLocation,
        theme,
        toggleTheme,
        assistOpen,
        setAssistOpen,
        cartDrawerOpen,
        setCartDrawerOpen,
        currentViewedProductId,
        setCurrentViewedProductId,
        notify,
        login,
        register,
        loginDemo,
        logout,
        refreshMe,
        refreshCart,
        addToCart,
        addBundleToCart,
        updateCartItem,
        removeCartItem,
        selectAllCart,
        toggleWishlist,
        toggleCompare,
        clearCompare,
        recordView,
      }}
    >
      {children}

      {/* Accessible Non-Focus-Stealing Live Toast Stack */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto px-4 py-3 rounded-full shadow-xl border text-xs font-heading font-semibold flex items-center gap-2.5 transition-all duration-200 ${
              t.tone === 'error'
                ? 'bg-red-600 text-white border-red-500'
                : t.tone === 'info'
                ? 'bg-zinc-800 text-zinc-100 border-zinc-700'
                : 'bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950 border-[#292826] dark:border-zinc-200'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                t.tone === 'error' ? 'bg-white' : 'bg-[#D97706]'
              }`}
              aria-hidden="true"
            />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
