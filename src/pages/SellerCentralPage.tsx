import React, { useEffect, useState, useCallback } from 'react';
import {
  LayoutDashboard,
  DollarSign,
  ShoppingBag,
  Package,
  AlertTriangle,
  Zap,
  Plus,
  Flame,
  Award,
  Search,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Order, Product } from '../types';
import { apiFetch } from '../lib/api';
import { FALLBACK_PRODUCT_SVG } from '../lib/format';

interface AdminOverview {
  kpis: {
    gmv: number;
    totalOrders: number;
    avgOrderValue: number;
    totalProducts: number;
    lowStockCount: number;
    activeDeals: number;
    totalUsers: number;
    primeMembers: number;
  };
  categoryPerformance: {
    category: string;
    product_count: number;
    units_sold: number;
    estimated_revenue: number;
  }[];
  recentOrders: Order[];
  inventory: Product[];
}

export function SellerCentralPage() {
  const { user, meta, formatPrice, loginDemo, notify } = useStore();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'inventory' | 'new-sku' | 'orders'>('inventory');
  const [invSearch, setInvSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [newSku, setNewSku] = useState({
    title: '',
    subtitle: '',
    brand: 'ARM Systems',
    category: 'Computers & Silicon',
    subcategory: 'Accessories',
    price: '199',
    original_price: '249',
    stock: '40',
    image: '',
    description: '',
    is_prime: true,
    is_deal: true,
    is_arm_choice: true,
    subscribe_save_eligible: false,
  });

  const loadDashboard = useCallback(async () => {
    if (user?.role !== 'admin') return;
    setLoading(true);
    try {
      const res = await apiFetch<AdminOverview>('/api/admin/overview');
      setOverview(res);
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setLoading(false);
    }
  }, [user, notify]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-8 space-y-5 shadow-md">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FEF9EC] dark:bg-amber-500/20 text-[#A16207] dark:text-amber-400 flex items-center justify-center">
            <LayoutDashboard className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="font-display font-bold text-3xl text-[#141413] dark:text-white">ARM Seller Central &amp; Merchant Console</h1>
          <p className="text-sm text-[#6B6860] dark:text-zinc-400 leading-relaxed">
            Manage FBA inventory, launch live Flash Drops, publish new SKUs into the SQLite catalog, inspect department revenue analytics, and fulfill customer orders.
          </p>
          <button
            type="button"
            onClick={() => loginDemo('admin')}
            className="w-full py-3.5 px-6 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-sm shadow-sm transition-colors"
          >
            Enter Seller Central (1-Click Admin Demo: Sarah Chen)
          </button>
        </div>
      </div>
    );
  }

  const handlePatchProduct = async (id: number, patch: Record<string, unknown>) => {
    try {
      const res = await apiFetch<{ product: Product }>(`/api/admin/products/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      if (overview) {
        setOverview({
          ...overview,
          inventory: overview.inventory.map((p) => (p.id === id ? res.product : p)),
        });
      }
      notify('SKU updated live in ARM Store catalog!');
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const handleCreateSku = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({
          ...newSku,
          price: Number(newSku.price),
          original_price: Number(newSku.original_price),
          stock: Number(newSku.stock),
        }),
      });
      setNewSku({ ...newSku, title: '', subtitle: '', description: '' });
      setActiveTab('inventory');
      await loadDashboard();
      notify('New product SKU published to ARM Store!');
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const handleUpdateOrderStatus = async (orderId: number, status: Order['status']) => {
    try {
      await apiFetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await loadDashboard();
      notify(`Order #${orderId} updated to "${status}"`);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  if (loading || !overview) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="h-24 rounded-3xl bg-[#E6E3DC] dark:bg-zinc-800 animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-[#E6E3DC] dark:bg-zinc-800 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const maxCatRev = Math.max(1, ...overview.categoryPerformance.map((c) => c.estimated_revenue));
  const filteredInventory = overview.inventory.filter((p) => {
    if (lowStockOnly && p.stock > 15) return false;
    if (!invSearch.trim()) return true;
    const q = invSearch.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Banner */}
      <div className="bento-obsidian border border-zinc-800 text-white rounded-3xl px-6 py-6 sm:px-8 sm:py-8 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="px-3 py-0.5 rounded-full bg-white/10 border border-white/15 text-amber-300 font-mono-num font-bold text-[11px] uppercase tracking-wider">
            ARM Seller Dashboard • FBA Enterprise
          </span>
          <h1 className="font-editorial font-semibold text-3xl sm:text-4xl text-white mt-2">
            Seller Dashboard, Analytics &amp; Fulfillment
          </h1>
          <p className="text-xs text-zinc-300 mt-1">
            Signed in as {user.name} • {overview.kpis.totalUsers.toLocaleString()} accounts ({overview.kpis.primeMembers.toLocaleString()} ARM+ Prime) • Live SQLite sync.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('new-sku')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-[#F0EEE9] text-[#141413] font-display font-bold text-xs shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>List a New Product SKU</span>
        </button>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          {
            label: 'Checkout Order GMV',
            val: formatPrice(overview.kpis.gmv),
            icon: DollarSign,
            accent: 'text-emerald-600 dark:text-emerald-400',
          },
          {
            label: 'Total Orders',
            val: overview.kpis.totalOrders.toLocaleString(),
            icon: ShoppingBag,
            accent: 'text-[#A16207] dark:text-amber-400',
          },
          {
            label: 'Avg Order Value',
            val: formatPrice(overview.kpis.avgOrderValue),
            icon: DollarSign,
            accent: 'text-[#A16207] dark:text-amber-400',
          },
          {
            label: 'Active Catalog SKUs',
            val: overview.kpis.totalProducts.toLocaleString(),
            icon: Package,
            accent: 'text-[#A16207] dark:text-amber-400',
          },
          {
            label: 'Live Flash Drops',
            val: overview.kpis.activeDeals.toLocaleString(),
            icon: Flame,
            accent: 'text-red-600 dark:text-red-400',
          },
          {
            label: 'Low Stock Alerts',
            val: overview.kpis.lowStockCount.toLocaleString(),
            icon: AlertTriangle,
            accent: 'text-amber-600 dark:text-amber-400',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white dark:bg-[#121216] rounded-2xl border border-[#E6E3DC] dark:border-zinc-800 p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs text-[#6B6860] dark:text-zinc-400 font-semibold">
                <span>{kpi.label}</span>
                <Icon className={`w-4 h-4 ${kpi.accent}`} aria-hidden="true" />
              </div>
              <p className="font-display font-extrabold text-xl text-[#141413] dark:text-white tabular-nums">{kpi.val}</p>
            </div>
          );
        })}
      </div>

      {/* Department Revenue Chart + Accessible Data Table (per ui-ux-pro-max Charts rule #10) */}
      <section className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <div>
            <h2 className="font-display font-bold text-lg text-[#141413] dark:text-white">
              Gross Catalog Sell-Through Revenue by Department
            </h2>
            <p className="text-xs text-[#6B6860] dark:text-zinc-400">
              Historical units sold × current Buy Box price across all 8 ARM Store departments
            </p>
          </div>

          <div className="space-y-3">
            {overview.categoryPerformance.map((cat) => {
              const pct = Math.max(6, Math.round((cat.estimated_revenue / maxCatRev) * 100));
              return (
                <div key={cat.category} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#141413] dark:text-zinc-200">{cat.category}</span>
                    <span className="font-display font-bold text-[#141413] dark:text-white tabular-nums">
                      {formatPrice(cat.estimated_revenue)} ({cat.units_sold.toLocaleString()} units)
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-[#F0EEE9] dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#141413] via-[#A16207] to-[#D97706] dark:from-amber-600 dark:to-amber-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Accessible Tabular Companion */}
        <div className="lg:col-span-5 overflow-x-auto">
          <h3 className="font-display font-bold text-sm text-[#141413] dark:text-white mb-3">Department Breakdown Table</h3>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6E3DC] dark:border-zinc-800 text-[#6B6860]/80">
                <th className="py-2">Department</th>
                <th className="py-2 text-right">SKUs</th>
                <th className="py-2 text-right">Units Sold</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E3DC]/70 dark:divide-zinc-800">
              {overview.categoryPerformance.map((cat) => (
                <tr key={cat.category}>
                  <td className="py-2 font-semibold text-[#141413] dark:text-zinc-200">{cat.category}</td>
                  <td className="py-2 text-right tabular-nums text-[#6B6860] dark:text-zinc-300">{cat.product_count}</td>
                  <td className="py-2 text-right font-bold tabular-nums text-[#141413] dark:text-white">
                    {cat.units_sold.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Operations Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E6E3DC] dark:border-zinc-800 pb-3">
        {[
          { id: 'inventory', label: `FBA Inventory & Deals (${overview.inventory.length})` },
          { id: 'orders', label: `Customer Order Fulfillment (${overview.recentOrders.length})` },
          { id: 'new-sku', label: '+ Publish New Product SKU' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id as typeof activeTab)}
            className={`px-4 py-2 rounded-full font-display font-bold text-xs sm:text-sm transition-colors ${
              activeTab === t.id
                ? 'bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950'
                : 'bg-white dark:bg-[#121216] border border-[#E6E3DC] dark:border-zinc-800 text-[#141413]/85 dark:text-zinc-300 hover:bg-[#F7F6F2] dark:hover:bg-zinc-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB A: INVENTORY & LIVE DEAL TOGGLES */}
      {activeTab === 'inventory' && (
        <section className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-4 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display font-bold text-lg text-[#141413] dark:text-white">Manage Catalog Pricing, Stock &amp; Badges</h2>
              <button
                type="button"
                onClick={() => setLowStockOnly((v) => !v)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  lowStockOnly
                    ? 'bg-red-600 border-red-600 text-white'
                    : 'bg-[#F7F6F2] dark:bg-zinc-900 border-[#E6E3DC] dark:border-zinc-700 text-[#6B6860] dark:text-zinc-300 hover:border-[#A16207]'
                }`}
              >
                Low Stock Only (&le;15)
              </button>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#6B6860]/80 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={invSearch}
                onChange={(e) => setInvSearch(e.target.value)}
                placeholder="Filter SKUs by title or brand..."
                aria-label="Filter inventory SKUs"
                className="w-full pl-9 pr-4 py-2 rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-xs text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
              />
            </div>
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6E3DC] dark:border-zinc-800 text-[#6B6860]/80 uppercase">
                <th className="py-3 pr-2">Product SKU</th>
                <th className="py-3 px-2 hidden md:table-cell">Department</th>
                <th className="py-3 px-2">Price ($)</th>
                <th className="py-3 px-2">Stock</th>
                <th className="py-3 pl-2">Badges</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E3DC]/70 dark:divide-zinc-800">
              {filteredInventory.map((item) => (
                <tr key={item.id} className="hover:bg-[#F7F6F2]/80 dark:hover:bg-zinc-900/50">
                  <td className="py-3 pr-2">
                    <div className="flex items-center gap-2.5 max-w-[220px] sm:max-w-xs">
                      <img
                        src={item.image}
                        alt=""
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                        }}
                        className="w-10 h-10 rounded-lg object-cover shrink-0 bg-[#F0EEE9] dark:bg-zinc-900"
                      />
                      <div className="min-w-0">
                        <p className="font-display font-bold text-[#141413] dark:text-white truncate">
                          {item.title}
                        </p>
                        <p className="text-[#6B6860]/80 truncate">{item.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-2 font-medium text-[#141413]/85 dark:text-zinc-300 hidden md:table-cell">{item.category}</td>
                  <td className="py-3 px-2">
                    <input
                      type="number"
                      step="0.01"
                      defaultValue={item.price}
                      aria-label={`Price for ${item.title}`}
                      onBlur={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isNaN(val) && val > 0 && val !== item.price) {
                          handlePatchProduct(item.id, { price: val });
                        }
                      }}
                      className="w-20 px-2 py-1.5 rounded-lg border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-[#141413] dark:text-white font-display font-bold tabular-nums focus:outline-none focus:border-[#A16207]"
                    />
                  </td>
                  <td className="py-3 px-2">
                    <input
                      type="number"
                      defaultValue={item.stock}
                      aria-label={`Stock for ${item.title}`}
                      onBlur={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isNaN(val) && val >= 0 && val !== item.stock) {
                          handlePatchProduct(item.id, { stock: val });
                        }
                      }}
                      className={`w-16 px-2 py-1.5 rounded-lg border bg-[#F7F6F2] dark:bg-zinc-900 font-bold tabular-nums focus:outline-none focus:border-[#A16207] ${
                        item.stock <= 15
                          ? 'border-red-400 text-red-600'
                          : 'border-[#E6E3DC] dark:border-zinc-700 text-[#141413] dark:text-white'
                      }`}
                    />
                  </td>
                  <td className="py-3 pl-2">
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => handlePatchProduct(item.id, { is_deal: !item.is_deal })}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-[11px] transition-colors ${
                          item.is_deal
                            ? 'bg-red-600 text-white'
                            : 'bg-[#F0EEE9] dark:bg-zinc-800 text-[#6B6860] dark:text-zinc-400'
                        }`}
                      >
                        <Flame className="w-3 h-3" aria-hidden="true" />
                        <span>Deal</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePatchProduct(item.id, { is_arm_choice: !item.is_arm_choice })}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-[11px] transition-colors ${
                          item.is_arm_choice
                            ? 'bg-[#141413] dark:bg-zinc-200 text-white dark:text-zinc-950'
                            : 'bg-[#F0EEE9] dark:bg-zinc-800 text-[#6B6860] dark:text-zinc-400'
                        }`}
                      >
                        <Award className="w-3 h-3" aria-hidden="true" />
                        <span>Choice</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePatchProduct(item.id, { is_prime: !item.is_prime })}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-[11px] transition-colors ${
                          item.is_prime
                            ? 'bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950'
                            : 'bg-[#F0EEE9] dark:bg-zinc-800 text-[#6B6860] dark:text-zinc-400'
                        }`}
                      >
                        <Zap className="w-3 h-3" aria-hidden="true" />
                        <span>Prime</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </section>
      )}

      {/* TAB B: ORDER FULFILLMENT MANAGER */}
      {activeTab === 'orders' && (
        <section className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 space-y-4 overflow-x-auto">
          <h2 className="font-display font-bold text-lg text-[#141413] dark:text-white">Marketplace Order Fulfillment Queue</h2>
          <table className="w-full min-w-[760px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E6E3DC] dark:border-zinc-800 text-[#6B6860]/80 uppercase">
                <th className="py-3 pr-3">Order Number</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Items</th>
                <th className="py-3 px-3">Total</th>
                <th className="py-3 px-3">Fulfillment Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E3DC]/70 dark:divide-zinc-800">
              {overview.recentOrders.map((ord) => (
                <tr key={ord.id}>
                  <td className="py-3 pr-3 font-display font-bold text-[#141413] dark:text-white tabular-nums">
                    {ord.order_number}
                    <span className="block text-[11px] font-normal text-[#6B6860]/80">
                      {ord.delivery_speed}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <strong className="text-[#141413] dark:text-white">{ord.customer_name}</strong>
                    <span className="block text-[#6B6860]/80">{ord.customer_email}</span>
                  </td>
                  <td className="py-3 px-3 max-w-xs truncate text-[#141413]/85 dark:text-zinc-300">
                    {ord.items.map((i) => `${i.quantity}x ${i.title}`).join(', ')}
                  </td>
                  <td className="py-3 px-3 font-display font-bold text-[#141413] dark:text-white tabular-nums">
                    {formatPrice(ord.total + ord.wallet_used)}
                  </td>
                  <td className="py-3 px-3">
                    <select
                      value={ord.status}
                      aria-label={`Fulfillment status for order ${ord.order_number}`}
                      onChange={(e) =>
                        handleUpdateOrderStatus(ord.id, e.target.value as Order['status'])
                      }
                      className="px-3 py-1.5 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 font-bold text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
                    >
                      {['Ordered', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Returned'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* TAB C: PUBLISH NEW PRODUCT SKU */}
      {activeTab === 'new-sku' && (
        <form
          onSubmit={handleCreateSku}
          className="max-w-2xl bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 sm:p-8 space-y-4 text-xs sm:text-sm"
        >
          <h2 className="font-display font-bold text-xl text-[#141413] dark:text-white">Publish a New Product to ARM Store</h2>

          <div>
            <label htmlFor="sku-title" className="block text-xs font-bold text-[#141413]/85 dark:text-zinc-300 mb-1">Product Title *</label>
            <input
              id="sku-title"
              required
              value={newSku.title}
              onChange={(e) => setNewSku({ ...newSku, title: e.target.value })}
              placeholder="e.g. ARM NeuralDock Pro Thunderbolt 5 16-Port Workstation Hub"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sku-brand" className="block text-xs font-bold text-[#141413]/85 dark:text-zinc-300 mb-1">Brand *</label>
              <input
                id="sku-brand"
                required
                value={newSku.brand}
                onChange={(e) => setNewSku({ ...newSku, brand: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
              />
            </div>
            <div>
              <label htmlFor="sku-cat" className="block text-xs font-bold text-[#141413]/85 dark:text-zinc-300 mb-1">Department *</label>
              <select
                id="sku-cat"
                value={newSku.category}
                onChange={(e) => setNewSku({ ...newSku, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-[#141413] dark:text-white font-semibold focus:outline-none focus:border-[#A16207]"
              >
                {(meta?.categories || []).map((c) => (
                  <option key={c.category} value={c.category}>
                    {c.category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="sku-price" className="block text-xs font-bold text-[#141413]/85 dark:text-zinc-300 mb-1">Buy Box Price ($ USD) *</label>
              <input
                id="sku-price"
                type="number"
                step="0.01"
                required
                value={newSku.price}
                onChange={(e) => setNewSku({ ...newSku, price: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
              />
            </div>
            <div>
              <label htmlFor="sku-orig" className="block text-xs font-bold text-[#141413]/85 dark:text-zinc-300 mb-1">List Price ($ USD)</label>
              <input
                id="sku-orig"
                type="number"
                step="0.01"
                value={newSku.original_price}
                onChange={(e) => setNewSku({ ...newSku, original_price: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
              />
            </div>
            <div>
              <label htmlFor="sku-stock" className="block text-xs font-bold text-[#141413]/85 dark:text-zinc-300 mb-1">FBA Inventory Units *</label>
              <input
                id="sku-stock"
                type="number"
                required
                value={newSku.stock}
                onChange={(e) => setNewSku({ ...newSku, stock: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sku-img" className="block text-xs font-bold text-[#141413]/85 dark:text-zinc-300 mb-1">Product Image URL (Optional)</label>
            <input
              id="sku-img"
              type="url"
              value={newSku.image}
              onChange={(e) => setNewSku({ ...newSku, image: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
            />
          </div>

          <div>
            <label htmlFor="sku-desc" className="block text-xs font-bold text-[#141413]/85 dark:text-zinc-300 mb-1">Description</label>
            <textarea
              id="sku-desc"
              rows={3}
              value={newSku.description}
              onChange={(e) => setNewSku({ ...newSku, description: e.target.value })}
              placeholder="Highlight performance, materials, and warranty..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-semibold pt-1 text-[#141413]/85 dark:text-zinc-300">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={newSku.is_prime}
                onChange={(e) => setNewSku({ ...newSku, is_prime: e.target.checked })}
                className="accent-[#A16207]"
              />
              <span>ARM Prime Eligible</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={newSku.is_deal}
                onChange={(e) => setNewSku({ ...newSku, is_deal: e.target.checked })}
                className="accent-[#A16207]"
              />
              <span>Feature in Flash Drops</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={newSku.is_arm_choice}
                onChange={(e) => setNewSku({ ...newSku, is_arm_choice: e.target.checked })}
                className="accent-[#A16207]"
              />
              <span>Award ARM&apos;s Choice</span>
            </label>
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-sm transition-colors"
          >
            Publish SKU to Live Marketplace
          </button>
        </form>
      )}
    </div>
  );
}
