import { Router } from 'express';
import { db } from '../db.ts';
import { requireAdmin } from '../auth.ts';
import { hydrateProduct, type RawProductRow } from './products.ts';

export const adminRouter = Router();

adminRouter.get('/overview', requireAdmin, (_req, res) => {
  const orderMetrics = db.prepare(`
    SELECT
      COUNT(*) as total_orders,
      COALESCE(ROUND(SUM(CASE WHEN status != 'Returned' THEN total + wallet_used ELSE 0 END), 2), 0) as gmv,
      COALESCE(ROUND(AVG(total + wallet_used), 2), 0) as avg_order_value
    FROM orders
  `).get() as { total_orders: number; gmv: number; avg_order_value: number };

  const productMetrics = db.prepare(`
    SELECT
      COUNT(*) as total_products,
      SUM(CASE WHEN stock <= 15 THEN 1 ELSE 0 END) as low_stock_count,
      SUM(CASE WHEN is_deal = 1 THEN 1 ELSE 0 END) as active_deals
    FROM products
  `).get() as { total_products: number; low_stock_count: number; active_deals: number };

  const userMetrics = db.prepare(`
    SELECT
      COUNT(*) as total_users,
      SUM(CASE WHEN is_prime = 1 THEN 1 ELSE 0 END) as prime_members
    FROM users
  `).get() as { total_users: number; prime_members: number };

  const categoryPerformance = db.prepare(`
    SELECT
      category,
      COUNT(*) as product_count,
      SUM(sold_count) as units_sold,
      ROUND(SUM(price * sold_count), 0) as estimated_revenue
    FROM products
    GROUP BY category
    ORDER BY estimated_revenue DESC
  `).all();

  const rawOrders = db.prepare(`
    SELECT o.*, u.name as customer_name, u.email as customer_email
    FROM orders o
    JOIN users u ON u.id = o.user_id
    ORDER BY o.id DESC
    LIMIT 25
  `).all() as Record<string, unknown>[];

  const itemStmt = db.prepare(`SELECT * FROM order_items WHERE order_id = ?`);
  const recentOrders = rawOrders.map((o) => ({
    ...o,
    shipping_address: JSON.parse(String(o.shipping_address_json || '{}')),
    items: itemStmt.all(Number(o.id))
  }));

  const inventory = (db.prepare(`SELECT * FROM products ORDER BY id DESC`).all() as unknown as RawProductRow[]).map(hydrateProduct);

  res.json({
    kpis: {
      gmv: orderMetrics.gmv,
      totalOrders: orderMetrics.total_orders,
      avgOrderValue: orderMetrics.avg_order_value,
      totalProducts: productMetrics.total_products,
      lowStockCount: productMetrics.low_stock_count,
      activeDeals: productMetrics.active_deals,
      totalUsers: userMetrics.total_users,
      primeMembers: userMetrics.prime_members
    },
    categoryPerformance,
    recentOrders,
    inventory
  });
});

adminRouter.post('/products', requireAdmin, (req, res) => {
  const {
    title,
    subtitle,
    brand,
    category,
    subcategory,
    price,
    original_price,
    stock = 30,
    is_prime = true,
    is_deal = false,
    is_arm_choice = false,
    subscribe_save_eligible = false,
    image,
    description
  } = req.body as Record<string, unknown>;

  if (!title || !brand || !category || !price) {
    res.status(400).json({ error: 'Title, brand, category, and price are required to list a new SKU.' });
    return;
  }

  const slug =
    String(title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 50) + `-${Date.now().toString().slice(-4)}`;

  const numPrice = Number(price);
  const numOrig = original_price ? Number(original_price) : Number((numPrice * 1.2).toFixed(2));
  const imgUrl =
    String(image || '').trim() ||
    'https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=900&q=80';

  const result = db.prepare(`
    INSERT INTO products (
      slug, title, subtitle, brand, category, subcategory, price, original_price, rating, review_count,
      stock, is_prime, is_best_seller, is_arm_choice, is_deal, deal_claimed, subscribe_save_eligible,
      seller_name, fulfilled_by_arm, image, images_json, variants_json, specs_json, highlights_json, description, sold_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 4.8, 1, ?, ?, 0, ?, ?, ?, ?, 'ARM Seller Central Partner', 1, ?, ?, '[]', '{}', ?, ?, 15)
  `).run(
    slug,
    String(title),
    String(subtitle || 'Fulfilled by ARM Overnight Prime Logistics'),
    String(brand),
    String(category),
    String(subcategory || 'Featured'),
    numPrice,
    numOrig,
    Number(stock),
    is_prime ? 1 : 0,
    is_arm_choice ? 1 : 0,
    is_deal ? 1 : 0,
    is_deal ? 45 : 0,
    subscribe_save_eligible ? 1 : 0,
    imgUrl,
    JSON.stringify([imgUrl]),
    JSON.stringify([
      'Listed via ARM Seller Central with verified quality inspection',
      'Eligible for ARM Prime rapid doorstep delivery and 30-day free return protection'
    ]),
    String(description || `${title} by ${brand} — backed by ARM Store A-to-Z Guarantee.`)
  );

  const pid = Number(result.lastInsertRowid);
  db.prepare(`
    INSERT INTO product_offers (product_id, seller_name, seller_rating, price, shipping_fee, is_prime, fulfilled_by_arm, condition_label)
    VALUES (?, 'ARM Seller Central Partner', 98, ?, 0, ?, 1, 'New')
  `).run(pid, numPrice, is_prime ? 1 : 0);

  const row = db.prepare(`SELECT * FROM products WHERE id = ?`).get(pid) as unknown as RawProductRow;
  res.status(201).json({ product: hydrateProduct(row) });
});

adminRouter.patch('/products/:id', requireAdmin, (req, res) => {
  const pid = Number(req.params.id);
  const existing = db.prepare(`SELECT * FROM products WHERE id = ?`).get(pid) as RawProductRow | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const { price, original_price, stock, is_deal, deal_claimed, is_prime, is_arm_choice, is_best_seller } = req.body as Record<string, unknown>;

  const nextPrice = typeof price === 'number' ? price : existing.price;
  const nextOrig = typeof original_price === 'number' ? original_price : existing.original_price;
  const nextStock = typeof stock === 'number' ? stock : existing.stock;
  const nextDeal = typeof is_deal === 'boolean' ? (is_deal ? 1 : 0) : existing.is_deal;
  const nextClaimed = typeof deal_claimed === 'number' ? deal_claimed : nextDeal ? Math.max(35, existing.deal_claimed) : 0;
  const nextPrime = typeof is_prime === 'boolean' ? (is_prime ? 1 : 0) : existing.is_prime;
  const nextChoice = typeof is_arm_choice === 'boolean' ? (is_arm_choice ? 1 : 0) : existing.is_arm_choice;
  const nextBest = typeof is_best_seller === 'boolean' ? (is_best_seller ? 1 : 0) : existing.is_best_seller;

  db.prepare(`
    UPDATE products
    SET price = ?, original_price = ?, stock = ?, is_deal = ?, deal_claimed = ?, is_prime = ?, is_arm_choice = ?, is_best_seller = ?
    WHERE id = ?
  `).run(nextPrice, nextOrig, nextStock, nextDeal, nextClaimed, nextPrime, nextChoice, nextBest, pid);

  const updated = db.prepare(`SELECT * FROM products WHERE id = ?`).get(pid) as unknown as RawProductRow;
  res.json({ product: hydrateProduct(updated) });
});

adminRouter.delete('/products/:id', requireAdmin, (req, res) => {
  db.prepare(`DELETE FROM products WHERE id = ?`).run(Number(req.params.id));
  res.json({ ok: true });
});

adminRouter.patch('/orders/:id/status', requireAdmin, (req, res) => {
  const orderId = Number(req.params.id);
  const { status } = req.body as { status?: string };
  if (!status) {
    res.status(400).json({ error: 'Status is required.' });
    return;
  }
  const eta =
    status === 'Delivered'
      ? 'Delivered'
      : status === 'Out for Delivery'
      ? 'Arriving Today by 8:00 PM'
      : status === 'Returned'
      ? 'Refunded'
      : 'In Transit — Fulfilled by ARM';

  db.prepare(`UPDATE orders SET status = ?, estimated_delivery = ? WHERE id = ?`).run(status, eta, orderId);
  res.json({ ok: true, status, estimated_delivery: eta });
});
