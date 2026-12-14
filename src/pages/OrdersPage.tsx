import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Search,
  Truck,
  RotateCcw,
  Check,
  RefreshCw,
  FastForward,
  FileText,
  Printer,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Order, Product } from '../types';
import { apiFetch } from '../lib/api';
import { FALLBACK_PRODUCT_SVG } from '../lib/format';
import { ArmLogo } from '../components/Logo';

const STAGES = ['Ordered', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'] as const;

export function OrdersPage() {
  const { user, formatPrice, loginDemo, addToCart, refreshMe, notify } = useStore();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [returnModalOrder, setReturnModalOrder] = useState<Order | null>(null);
  const [returnReason, setReturnReason] = useState('Changed mind / No longer needed');
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInvoiceOrder(null);
        setReturnModalOrder(null);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const fetchOrders = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusTab !== 'All') params.set('status', statusTab);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      const res = await apiFetch<{ orders: Order[] }>(`/api/orders?${params.toString()}`);
      setOrders(res.orders);
    } finally {
      setLoading(false);
    }
  }, [user, statusTab, searchQuery]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-8 space-y-4 shadow-sm">
          <Package className="w-10 h-10 mx-auto text-[#A16207] dark:text-amber-400" aria-hidden="true" />
          <h1 className="font-display font-bold text-3xl text-[#141413] dark:text-white">Track Your Orders &amp; Returns</h1>
          <p className="text-sm text-[#6B6860] dark:text-zinc-400">
            Sign in or try our 1-Click Prime Shopper Demo to inspect live 5-stage order tracking and instant wallet refunds.
          </p>
          <button
            type="button"
            onClick={() => loginDemo('shopper')}
            className="w-full py-3 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-sm transition-colors"
          >
            1-Click Demo: Alex Mercer (View Sample Orders)
          </button>
          <Link to="/auth" className="block text-xs font-bold text-[#A16207] dark:text-amber-400 hover:underline">
            Sign in with another account
          </Link>
        </div>
      </div>
    );
  }

  const handleAdvanceStage = async (orderId: number) => {
    try {
      const res = await apiFetch<{ status: Order['status']; estimated_delivery: string }>(
        `/api/orders/${orderId}/advance`,
        { method: 'POST' }
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, status: res.status, estimated_delivery: res.estimated_delivery }
            : o
        )
      );
      notify(`Tracking updated: Package is now "${res.status}"`);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const handleConfirmReturn = async () => {
    if (!returnModalOrder) return;
    try {
      const res = await apiFetch<{ message: string }>(`/api/orders/${returnModalOrder.id}/return`, {
        method: 'POST',
        body: JSON.stringify({ reason: returnReason }),
      });
      setReturnModalOrder(null);
      await Promise.all([refreshMe(), fetchOrders()]);
      notify(res.message);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const handleBuyAgain = async (productId: number | null) => {
    if (!productId) return;
    try {
      const res = await apiFetch<{ product: Product }>(`/api/products/${productId}`);
      await addToCart({ product: res.product, quantity: 1 });
    } catch {
      notify('Unable to load item for reorder.', 'error');
    }
  };

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Search */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial font-semibold text-3xl sm:text-4xl text-[#141413] dark:text-white">Your Orders &amp; Returns</h1>
          <p className="text-xs text-[#6B6860] dark:text-zinc-400 mt-0.5">
            Track real-time fulfillment milestones, reorder essentials, or request instant wallet refunds.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#6B6860]/80 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search all orders or order ID..."
            aria-label="Search your orders"
            className="w-full pl-9 pr-4 py-2.5 rounded-full border border-[#E6E3DC] dark:border-zinc-700 bg-white dark:bg-[#121216] text-xs text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
          />
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E6E3DC] dark:border-zinc-800 pb-3">
        {['All', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Returned'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusTab(tab)}
            className={`px-4 py-1.5 rounded-full text-xs font-display font-bold transition-colors ${
              statusTab === tab
                ? 'bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950'
                : 'bg-white dark:bg-[#121216] border border-[#E6E3DC] dark:border-zinc-800 text-[#141413]/85 dark:text-zinc-300 hover:bg-[#F7F6F2] dark:hover:bg-zinc-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-64 rounded-3xl bg-[#E6E3DC]/70 dark:bg-zinc-800 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-12 text-center space-y-3">
          <h2 className="font-display font-bold text-lg text-[#141413] dark:text-white">No matching orders found</h2>
          <Link
            to="/catalog"
            className="inline-block px-5 py-2.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs transition-colors"
          >
            Explore ARM Store Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const currentStageIdx = STAGES.indexOf(order.status as (typeof STAGES)[number]);
            const isReturned = order.status === 'Returned';

            return (
              <article
                key={order.id}
                className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 overflow-hidden shadow-2xs"
              >
                {/* Order Top Metadata Strip */}
                <div className="px-6 py-4 bg-[#F7F6F2] dark:bg-zinc-900/70 border-b border-[#E6E3DC] dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div className="flex flex-wrap gap-6">
                    <div>
                      <span className="block text-[#6B6860]/80 uppercase font-bold text-[10px]">Order Placed</span>
                      <strong className="font-semibold text-[#141413] dark:text-white">{order.created_at.slice(0, 10)}</strong>
                    </div>
                    <div>
                      <span className="block text-[#6B6860]/80 uppercase font-bold text-[10px]">Total</span>
                      <strong className="font-display font-bold text-[#141413] dark:text-white tabular-nums">
                        {formatPrice(order.total + order.wallet_used)}
                      </strong>
                    </div>
                    <div>
                      <span className="block text-[#6B6860]/80 uppercase font-bold text-[10px]">Ship To</span>
                      <strong className="font-semibold text-[#141413] dark:text-white">
                        {order.shipping_address?.full_name} ({order.shipping_address?.city})
                      </strong>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="block text-[#6B6860]/80 uppercase font-bold text-[10px] tabular-nums">
                      Order # {order.order_number}
                    </span>
                    <span className="text-[11px] text-[#A16207] dark:text-amber-400 font-semibold inline-flex items-center gap-1">
                      <FileText className="w-3 h-3" aria-hidden="true" />
                      <span>Tracking: {order.tracking_number}</span>
                    </span>
                  </div>
                </div>

                {/* 5-Stage Visual Tracking Pipeline */}
                <div className="p-6 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className={`font-display font-bold text-lg ${isReturned ? 'text-red-600' : 'text-emerald-600 dark:text-emerald-400'}`}>
                        {isReturned ? 'Returned & Refunded to ARM Wallet' : `${order.status} — ${order.estimated_delivery}`}
                      </h2>
                      <p className="text-xs text-[#6B6860] dark:text-zinc-400">
                        Service: {order.delivery_speed} • Payment: {order.payment_method}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {!isReturned && order.status !== 'Delivered' && (
                        <button
                          type="button"
                          onClick={() => handleAdvanceStage(order.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FEF9EC] dark:bg-amber-500/20 hover:bg-amber-100 dark:hover:bg-amber-500/25 text-[#A16207] dark:text-amber-300 font-display font-bold text-xs transition-colors"
                        >
                          <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Simulate Next Delivery Stage</span>
                        </button>
                      )}

                      {!isReturned && (
                        <button
                          type="button"
                          onClick={() => setReturnModalOrder(order)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E6E3DC] dark:border-zinc-700 hover:border-red-400 text-xs font-display font-bold text-[#141413]/85 dark:text-zinc-200 transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Return or Refund</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(order)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E6E3DC] dark:border-zinc-700 hover:border-[#A16207] text-xs font-display font-bold text-[#141413]/85 dark:text-zinc-200 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>View Invoice</span>
                      </button>
                    </div>
                  </div>

                  {!isReturned && (
                    <div className="grid grid-cols-5 gap-2 pt-1">
                      {STAGES.map((stage, idx) => {
                        const completed = idx <= currentStageIdx;
                        return (
                          <div key={stage} className="space-y-1.5">
                            <div className="flex items-center gap-1.5">
                              <div
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                                  completed
                                    ? 'bg-[#141413] dark:bg-zinc-100 text-white dark:text-zinc-950'
                                    : 'bg-[#E6E3DC] dark:bg-zinc-800 text-[#6B6860]/80'
                                }`}
                              >
                                {completed ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : idx + 1}
                              </div>
                              <div
                                className={`h-1 flex-1 rounded-full ${
                                  completed ? 'bg-[#A16207]' : 'bg-[#E6E3DC] dark:bg-zinc-800'
                                }`}
                              />
                            </div>
                            <p
                              className={`text-[11px] font-display font-bold ${
                                completed ? 'text-[#141413] dark:text-white' : 'text-[#6B6860]/80'
                              }`}
                            >
                              {stage}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Line Items */}
                  <div className="divide-y divide-[#E6E3DC]/70 dark:divide-zinc-800 pt-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center gap-4">
                        <img
                          src={item.image}
                          alt={item.title}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = FALLBACK_PRODUCT_SVG;
                          }}
                          className="w-20 h-20 rounded-2xl object-cover bg-[#F0EEE9] dark:bg-zinc-900 shrink-0"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          {item.product_id ? (
                            <Link
                              to={`/product/${item.product_id}`}
                              className="font-display font-bold text-sm text-[#141413] dark:text-white hover:text-[#A16207] dark:hover:text-amber-400 line-clamp-2"
                            >
                              {item.title}
                            </Link>
                          ) : (
                            <p className="font-display font-bold text-sm text-[#141413] dark:text-white">{item.title}</p>
                          )}
                          <p className="text-xs text-[#6B6860] dark:text-zinc-400">
                            Qty: {item.quantity} • {formatPrice(item.price)} each • Sold by {item.seller_name}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleBuyAgain(item.product_id)}
                          className="self-start sm:self-center inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs shrink-0 transition-colors"
                        >
                          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Buy it again</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Self-Service Return & Instant Wallet Refund Modal */}
      {returnModalOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Return order and receive instant refund"
        >
          <div className="fixed inset-0 bg-zinc-950/60" onClick={() => setReturnModalOrder(null)} />
          <div className="relative w-full max-w-md bg-white dark:bg-[#121216] rounded-3xl p-6 shadow-2xl border border-[#E6E3DC] dark:border-zinc-800 space-y-4 z-10">
            <h2 className="font-display font-bold text-lg text-[#141413] dark:text-white flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
              <span>Instant Self-Service Return</span>
            </h2>
            <p className="text-xs text-[#6B6860] dark:text-zinc-400 leading-relaxed">
              Order <strong>{returnModalOrder.order_number}</strong> is covered by ARM&apos;s 30-day guarantee. Your full payment of{' '}
              <strong>{formatPrice(returnModalOrder.total + returnModalOrder.wallet_used)}</strong> will be credited back to your ARM Pay Wallet immediately.
            </p>
            <div>
              <label htmlFor="ret-reason" className="block text-xs font-semibold mb-1 text-[#141413]/85 dark:text-zinc-300">
                Reason for return
              </label>
              <select
                id="ret-reason"
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-xs font-semibold text-[#141413] dark:text-white"
              >
                <option>Changed mind / No longer needed</option>
                <option>Ordered wrong configuration or size</option>
                <option>Found better price on ARM Deal</option>
                <option>Arrived damaged or defective</option>
              </select>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setReturnModalOrder(null)}
                className="px-4 py-2 rounded-full border border-[#E6E3DC] dark:border-zinc-700 text-xs font-bold text-[#141413]/85 dark:text-zinc-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReturn}
                className="px-5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white font-display font-bold text-xs"
              >
                Confirm Return &amp; Instant Refund
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Printable Order Tax Invoice Modal */}
      {invoiceOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Tax Invoice for Order ${invoiceOrder.order_number}`}
        >
          <div className="fixed inset-0 bg-zinc-950/65 backdrop-blur-xs" onClick={() => setInvoiceOrder(null)} />
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-[#121216] rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#E6E3DC] dark:border-zinc-800 space-y-6 z-10">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E6E3DC] dark:border-zinc-800">
              <div className="space-y-1">
                <ArmLogo variant="light" />
                <p className="text-xs font-display font-bold uppercase tracking-wider text-[#6B6860]/80 pt-1">
                  Official Order Details &amp; Tax Invoice
                </p>
              </div>
              <div className="flex items-center gap-2 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-amber-400 text-white font-display font-bold text-xs transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceOrder(null)}
                  aria-label="Close invoice"
                  className="w-9 h-9 rounded-full hover:bg-[#F0EEE9] dark:hover:bg-zinc-800 flex items-center justify-center text-[#6B6860] dark:text-zinc-300"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-[#F7F6F2] dark:bg-zinc-900/60 p-4 rounded-2xl">
              <div>
                <p className="text-[#6B6860]/80 font-semibold">Order Number</p>
                <p className="font-display font-bold text-[#141413] dark:text-white mt-0.5 tabular-nums">{invoiceOrder.order_number}</p>
                <p className="text-[#6B6860]/80 mt-2 font-semibold">Order Placed</p>
                <p className="font-semibold text-[#141413] dark:text-white mt-0.5">{invoiceOrder.created_at.slice(0, 10)}</p>
              </div>
              <div>
                <p className="text-[#6B6860]/80 font-semibold">Shipping Address</p>
                <p className="font-bold text-[#141413] dark:text-white mt-0.5">{invoiceOrder.shipping_address?.full_name}</p>
                <p className="text-[#6B6860] dark:text-zinc-300">{invoiceOrder.shipping_address?.street}</p>
                <p className="text-[#6B6860] dark:text-zinc-300">
                  {invoiceOrder.shipping_address?.city}, {invoiceOrder.shipping_address?.state}{' '}
                  {invoiceOrder.shipping_address?.zip}
                </p>
              </div>
              <div>
                <p className="text-[#6B6860]/80 font-semibold">Payment &amp; Fulfillment</p>
                <p className="font-semibold text-[#141413] dark:text-white mt-0.5">{invoiceOrder.payment_method}</p>
                <p className="text-[#6B6860] dark:text-zinc-400 mt-1">{invoiceOrder.delivery_speed}</p>
                <p className="text-[#A16207] dark:text-amber-400 font-semibold mt-1 tabular-nums">
                  {invoiceOrder.tracking_number}
                </p>
              </div>
            </div>

            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E6E3DC] dark:border-zinc-800 text-[#6B6860]/80 uppercase">
                  <th className="py-2 pr-3">Item Description</th>
                  <th className="py-2 px-2 text-center">Qty</th>
                  <th className="py-2 px-2 text-right">Unit Price</th>
                  <th className="py-2 pl-2 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E3DC]/70 dark:divide-zinc-800">
                {invoiceOrder.items.map((it) => (
                  <tr key={it.id}>
                    <td className="py-2.5 pr-3">
                      <p className="font-display font-semibold text-[#141413] dark:text-white">{it.title}</p>
                      <p className="text-[11px] text-[#6B6860]/80">
                        Sold by {it.seller_name} {it.selected_variant ? `• ${it.selected_variant}` : ''}
                      </p>
                    </td>
                    <td className="py-2.5 px-2 text-center tabular-nums text-[#141413]/85 dark:text-zinc-300">{it.quantity}</td>
                    <td className="py-2.5 px-2 text-right tabular-nums text-[#141413]/85 dark:text-zinc-300">{formatPrice(it.price)}</td>
                    <td className="py-2.5 pl-2 text-right font-display font-bold text-[#141413] dark:text-white tabular-nums">
                      {formatPrice(it.price * it.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="ml-auto max-w-xs space-y-1.5 text-xs pt-3 border-t border-[#E6E3DC] dark:border-zinc-800">
              <div className="flex justify-between">
                <span className="text-[#6B6860] dark:text-zinc-400">Item(s) Subtotal:</span>
                <span className="tabular-nums text-[#141413] dark:text-white">{formatPrice(invoiceOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6860] dark:text-zinc-400">Shipping &amp; Handling:</span>
                <span className="tabular-nums text-[#141413] dark:text-white">
                  {invoiceOrder.shipping_fee === 0 ? 'FREE' : formatPrice(invoiceOrder.shipping_fee)}
                </span>
              </div>
              {invoiceOrder.discount_amount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>Promotions{invoiceOrder.coupon_code ? ` (${invoiceOrder.coupon_code})` : ''}:</span>
                  <span className="tabular-nums">−{formatPrice(invoiceOrder.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#6B6860] dark:text-zinc-400">Estimated Tax (8%):</span>
                <span className="tabular-nums text-[#141413] dark:text-white">{formatPrice(invoiceOrder.tax)}</span>
              </div>
              {invoiceOrder.wallet_used > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span>ARM Pay Wallet Applied:</span>
                  <span className="tabular-nums">−{formatPrice(invoiceOrder.wallet_used)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#E6E3DC] dark:border-zinc-800 font-display font-bold text-sm text-[#141413] dark:text-white">
                <span>Grand Total Paid:</span>
                <span className="tabular-nums text-[#A16207] dark:text-amber-400">{formatPrice(invoiceOrder.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
