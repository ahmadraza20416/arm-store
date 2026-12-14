import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2 } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { apiFetch } from '../lib/api';

interface PricePoint {
  label: string;
  daysAgo: number;
  price: number;
}

interface PriceHistoryPayload {
  points: PricePoint[];
  stats: {
    currentPrice: number;
    lowestPrice: number;
    highestPrice: number;
    avgPrice: number;
    isAt90DayLow: boolean;
  };
}

export function PriceHistoryCard({ product }: { product: Product }) {
  const { user, formatPrice, notify } = useStore();
  const [history, setHistory] = useState<PriceHistoryPayload | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [targetPrice, setTargetPrice] = useState(() =>
    String(Math.max(1, Math.round(product.price * 0.9)))
  );
  const [savingAlert, setSavingAlert] = useState(false);

  useEffect(() => {
    setTargetPrice(String(Math.max(1, Math.round(product.price * 0.9))));
    apiFetch<PriceHistoryPayload>(`/api/products/${product.id}/price-history`)
      .then(setHistory)
      .catch(() => {});
  }, [product.id, product.price]);

  if (!history || history.points.length === 0) return null;

  const { points, stats } = history;
  const minVal = Math.min(...points.map((p) => p.price)) * 0.97;
  const maxVal = Math.max(...points.map((p) => p.price)) * 1.03;
  const range = Math.max(1, maxVal - minVal);

  const width = 600;
  const height = 140;
  const padX = 20;
  const padY = 16;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;

  const coords = points.map((pt, idx) => {
    const x = padX + (idx / Math.max(1, points.length - 1)) * chartW;
    const y = padY + chartH - ((pt.price - minVal) / range) * chartH;
    return { x, y, ...pt };
  });

  const linePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPoints = `${coords[0].x.toFixed(1)},${padY + chartH} ${linePoints} ${coords[coords.length - 1].x.toFixed(1)},${padY + chartH}`;
  const activePoint = hoveredIdx !== null ? coords[hoveredIdx] : coords[coords.length - 1];

  const handleSetAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify('Sign in (or use 1-Click Prime Demo) to arm Price Drop Alerts.', 'info');
      return;
    }
    setSavingAlert(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/price-alerts', {
        method: 'POST',
        body: JSON.stringify({
          productId: product.id,
          targetPrice: Number(targetPrice),
        }),
      });
      notify(res.message);
    } catch (err) {
      notify((err as Error).message, 'error');
    } finally {
      setSavingAlert(false);
    }
  };

  return (
    <section
      aria-labelledby="price-history-heading"
      className="bg-white dark:bg-[#121216] rounded-3xl border border-[#E6E3DC] dark:border-zinc-800 p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
    >
      {/* Left: 90-Day Price History Sparkline (7 cols) */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 id="price-history-heading" className="font-display font-semibold text-xl text-[#141413] dark:text-white">
                90-Day Price History
              </h2>
              {stats.isAt90DayLow && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FEF9EC] dark:bg-amber-500/15 text-[#A16207] dark:text-amber-300 border border-[#F3E1B0] dark:border-amber-500/30 text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>At 90-Day Low</span>
                </span>
              )}
            </div>
            <p className="text-xs text-[#6B6860] dark:text-zinc-400 mt-0.5">
              Verified daily price tracking • {activePoint.label}:{' '}
              <strong className="font-mono-num text-[#141413] dark:text-zinc-200">{formatPrice(activePoint.price)}</strong>
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div>
              <span className="text-[11px] font-medium text-[#6B6860] dark:text-zinc-400 block">Current</span>
              <span className="font-mono-num font-bold text-sm text-[#141413] dark:text-white">
                {formatPrice(stats.currentPrice)}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-medium text-[#6B6860] dark:text-zinc-400 block">90-Day Avg</span>
              <span className="font-mono-num font-bold text-sm text-[#141413] dark:text-white">
                {formatPrice(stats.avgPrice)}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-medium text-[#6B6860] dark:text-zinc-400 block">90-Day Low</span>
              <span className="font-mono-num font-bold text-sm text-[#A16207] dark:text-amber-400">
                {formatPrice(stats.lowestPrice)}
              </span>
            </div>
          </div>
        </div>

        {/* Minimalist Burnished Brass Sparkline Card */}
        <div className="w-full bg-[#F7F6F2] dark:bg-[#1A1A20] rounded-2xl p-4 border border-[#E6E3DC] dark:border-zinc-800 flex flex-col justify-between">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-32 overflow-visible"
            role="img"
            aria-label={`90-day price history chart ranging from ${formatPrice(stats.lowestPrice)} to ${formatPrice(stats.highestPrice)}`}
          >
            <defs>
              <linearGradient id="atelierSparkGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#A16207" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#A16207" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            <polygon points={areaPoints} fill="url(#atelierSparkGrad)" />
            <polyline
              fill="none"
              stroke="#A16207"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={linePoints}
            />

            {coords.map((c, idx) => {
              const isActive = hoveredIdx === idx || (hoveredIdx === null && idx === coords.length - 1);
              return (
                <g key={c.label}>
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={isActive ? 5 : 3.5}
                    fill={isActive ? '#854D0E' : '#D97706'}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={16}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  />
                </g>
              );
            })}
          </svg>

          <div className="flex justify-between px-2 font-mono-num text-[11px] font-medium text-[#6B6860] dark:text-zinc-400 pt-1">
            {coords.map((c) => (
              <span key={c.label}>{c.label}</span>
            ))}
          </div>

          <table className="sr-only">
            <caption>90-Day Price History Data</caption>
            <thead>
              <tr>
                <th>Date</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {points.map((pt) => (
                <tr key={pt.label}>
                  <td>{pt.label}</td>
                  <td>{formatPrice(pt.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Right: Set Price Drop Alert Form (5 cols) */}
      <form
        onSubmit={handleSetAlert}
        className="lg:col-span-5 lg:border-l lg:border-[#E6E3DC] dark:lg:border-zinc-800 lg:pl-8 space-y-3.5"
      >
        <div className="flex items-center gap-2 font-display font-semibold text-lg text-[#141413] dark:text-white">
          <Bell className="w-4 h-4 text-[#A16207] dark:text-amber-400" aria-hidden="true" />
          <span>Set Price Drop Alert</span>
        </div>
        <p className="text-xs text-[#6B6860] dark:text-zinc-400 leading-relaxed">
          Receive an instant alert when this product drops to your target USD price. Manage tracked alerts in your Account Hub.
        </p>

        <div>
          <label htmlFor="target-price-input" className="block text-xs font-medium text-[#6B6860] dark:text-zinc-300 mb-1.5">
            Target Price ($ USD)
          </label>
          <input
            id="target-price-input"
            type="number"
            min="1"
            step="1"
            required
            value={targetPrice}
            onChange={(e) => setTargetPrice(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-[#E6E3DC] dark:border-zinc-700 bg-[#F7F6F2] dark:bg-zinc-900 text-sm font-mono-num font-semibold text-[#141413] dark:text-white focus:outline-none focus:border-[#A16207]"
          />
        </div>

        <button
          type="submit"
          disabled={savingAlert}
          className="px-6 py-2.5 rounded-full bg-[#141413] hover:bg-[#A16207] dark:bg-zinc-100 dark:hover:bg-amber-400 text-white dark:text-zinc-950 disabled:opacity-50 font-heading font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Bell className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{savingAlert ? 'Arming Alert...' : 'Set Alert'}</span>
        </button>
      </form>
    </section>
  );
}
