import { Router } from 'express';
import { db } from '../db.ts';
import { requireAuth } from '../auth.ts';

export const extrasRouter = Router();

function computeNextDeliveryDate(interval: string, skipExtra = false): string {
  const days =
    interval === 'Every 2 weeks'
      ? 14
      : interval === 'Every 2 months'
      ? 60
      : interval === 'Every 3 months'
      ? 90
      : 30;
  const totalDays = skipExtra ? days * 2 : days;
  const d = new Date();
  d.setDate(d.getDate() + totalDays);
  return d.toISOString().slice(0, 10);
}

// Deterministic 90-day price history grounded in SKU list & Buy Box price
extrasRouter.get('/products/:id/price-history', (req, res) => {
  const productId = Number(req.params.id);
  const product = db
    .prepare(`SELECT id, price, original_price, is_deal FROM products WHERE id = ?`)
    .get(productId) as unknown as { id: number; price: number; original_price: number; is_deal: number } | undefined;

  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const listPrice = Math.max(product.original_price, product.price);
  const currentPrice = product.price;
  const spread = Math.max(listPrice - currentPrice, currentPrice * 0.08);

  const offsets = [90, 75, 60, 45, 30, 15, 7, 0];
  const waveFactors = [0.95, 0.88, 0.72, 0.92, 0.65, 0.45, 0.25, 0];

  const points = offsets.map((daysAgo, idx) => {
    const dt = new Date();
    dt.setDate(dt.getDate() - daysAgo);
    const label =
      daysAgo === 0
        ? 'Today'
        : dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const seedJitter = (((product.id * 17 + idx * 31) % 11) - 5) * 0.015;
    const priceVal =
      daysAgo === 0
        ? currentPrice
        : Number(
            Math.max(
              currentPrice * 0.96,
              Math.min(listPrice, currentPrice + spread * waveFactors[idx] * (1 + seedJitter))
            ).toFixed(2)
          );
    return { label, daysAgo, price: priceVal };
  });

  const prices = points.map((p) => p.price);
  const lowestPrice = Math.min(...prices);
  const highestPrice = Math.max(...prices);
  const avgPrice = Number((prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2));

  res.json({
    points,
    stats: {
      currentPrice,
      lowestPrice,
      highestPrice,
      avgPrice,
      isAt90DayLow: currentPrice <= lowestPrice + 0.01,
    },
  });
});

// === PRICE DROP ALERTS ===
extrasRouter.get('/price-alerts', requireAuth, (req, res) => {
  const alerts = db
    .prepare(
      `
      SELECT
        pa.id, pa.product_id, pa.target_price, pa.active, pa.created_at,
        p.slug, p.title, p.brand, p.price as current_price, p.original_price, p.image, p.is_deal
      FROM price_alerts pa
      JOIN products p ON p.id = pa.product_id
      WHERE pa.user_id = ?
      ORDER BY pa.id DESC
    `
    )
    .all(req.user!.id);

  res.json({ alerts });
});

extrasRouter.post('/price-alerts', requireAuth, (req, res) => {
  const { productId, targetPrice } = req.body as { productId?: number; targetPrice?: number };
  const target = Number(targetPrice);
  if (!productId || Number.isNaN(target) || target <= 0) {
    res.status(400).json({ error: 'Please enter a valid target alert price greater than $0.' });
    return;
  }

  db.prepare(
    `
    INSERT INTO price_alerts (user_id, product_id, target_price, active)
    VALUES (?, ?, ?, 1)
    ON CONFLICT(user_id, product_id) DO UPDATE SET target_price = excluded.target_price, active = 1
  `
  ).run(req.user!.id, Number(productId), Number(target.toFixed(2)));

  res.status(201).json({
    ok: true,
    message: `Price Drop Alert armed! We will notify you the moment this item hits $${target.toFixed(2)} or lower.`,
  });
});

extrasRouter.delete('/price-alerts/:id', requireAuth, (req, res) => {
  db.prepare(`DELETE FROM price_alerts WHERE id = ? AND user_id = ?`).run(Number(req.params.id), req.user!.id);
  res.json({ ok: true });
});

// === SUBSCRIBE & SAVE RECURRING DELIVERIES ===
extrasRouter.get('/subscriptions', requireAuth, (req, res) => {
  const count = (
    db.prepare(`SELECT COUNT(*) as c FROM subscriptions WHERE user_id = ?`).get(req.user!.id) as unknown as { c: number }
  ).c;

  if (count === 0 && req.user!.email === 'alex@armstore.com') {
    const eligible = db
      .prepare(`SELECT id, price FROM products WHERE subscribe_save_eligible = 1 LIMIT 2`)
      .all() as unknown as { id: number; price: number }[];
    const ins = db.prepare(`
      INSERT INTO subscriptions (user_id, product_id, quantity, interval_label, unit_price, status, next_delivery_date)
      VALUES (?, ?, 1, 'Every 1 month', ?, 'Active', ?)
    `);
    for (const ep of eligible) {
      ins.run(req.user!.id, ep.id, Number((ep.price * 0.9).toFixed(2)), computeNextDeliveryDate('Every 1 month'));
    }
  }

  const subscriptions = db
    .prepare(
      `
      SELECT
        s.*,
        p.slug, p.title, p.brand, p.image, p.price as standard_price
      FROM subscriptions s
      JOIN products p ON p.id = s.product_id
      WHERE s.user_id = ?
      ORDER BY CASE WHEN s.status = 'Active' THEN 0 ELSE 1 END, s.id DESC
    `
    )
    .all(req.user!.id);

  res.json({ subscriptions });
});

extrasRouter.patch('/subscriptions/:id', requireAuth, (req, res) => {
  const subId = Number(req.params.id);
  const existing = db
    .prepare(`SELECT * FROM subscriptions WHERE id = ? AND user_id = ?`)
    .get(subId, req.user!.id) as unknown as
    | { id: number; quantity: number; interval_label: string; status: string; next_delivery_date: string }
    | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Subscription not found.' });
    return;
  }

  const { interval_label, quantity, status, skipNext } = req.body as {
    interval_label?: string;
    quantity?: number;
    status?: 'Active' | 'Paused' | 'Cancelled';
    skipNext?: boolean;
  };

  const nextInterval = interval_label || existing.interval_label;
  const nextQty = typeof quantity === 'number' && quantity >= 1 ? Math.min(10, quantity) : existing.quantity;
  const nextStatus = status || existing.status;
  const nextDate = skipNext
    ? computeNextDeliveryDate(nextInterval, true)
    : interval_label
    ? computeNextDeliveryDate(nextInterval, false)
    : existing.next_delivery_date;

  db.prepare(
    `UPDATE subscriptions SET interval_label = ?, quantity = ?, status = ?, next_delivery_date = ? WHERE id = ? AND user_id = ?`
  ).run(nextInterval, nextQty, nextStatus, nextDate, subId, req.user!.id);

  res.json({
    ok: true,
    next_delivery_date: nextDate,
    message: skipNext
      ? `Skipped next shipment — rescheduled to ${nextDate}.`
      : `Subscription updated (${nextStatus}, ${nextInterval}).`,
  });
});
