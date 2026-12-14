import { Router } from 'express';
import { db } from '../db.ts';

export const productsRouter = Router();

export interface RawProductRow {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  brand: string;
  category: string;
  subcategory: string;
  price: number;
  original_price: number;
  rating: number;
  review_count: number;
  stock: number;
  is_prime: number;
  is_best_seller: number;
  is_arm_choice: number;
  is_deal: number;
  deal_claimed: number;
  subscribe_save_eligible: number;
  seller_name: string;
  fulfilled_by_arm: number;
  image: string;
  images_json: string;
  variants_json: string;
  specs_json: string;
  highlights_json: string;
  description: string;
  sold_count: number;
  created_at: string;
}

export function hydrateProduct(row: RawProductRow) {
  const discountPercent =
    row.original_price > row.price
      ? Math.round(((row.original_price - row.price) / row.original_price) * 100)
      : 0;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    brand: row.brand,
    category: row.category,
    subcategory: row.subcategory,
    price: row.price,
    original_price: row.original_price,
    discount_percent: discountPercent,
    rating: row.rating,
    review_count: row.review_count,
    stock: row.stock,
    is_prime: Boolean(row.is_prime),
    is_best_seller: Boolean(row.is_best_seller),
    is_arm_choice: Boolean(row.is_arm_choice),
    is_deal: Boolean(row.is_deal),
    deal_claimed: row.deal_claimed,
    subscribe_save_eligible: Boolean(row.subscribe_save_eligible),
    seller_name: row.seller_name,
    fulfilled_by_arm: Boolean(row.fulfilled_by_arm),
    image: row.image,
    images: JSON.parse(row.images_json || '[]'),
    variants: JSON.parse(row.variants_json || '[]'),
    specs: JSON.parse(row.specs_json || '{}'),
    highlights: JSON.parse(row.highlights_json || '[]'),
    description: row.description,
    sold_count: row.sold_count,
    created_at: row.created_at
  };
}

productsRouter.get('/meta', (_req, res) => {
  const categories = db.prepare(`
    SELECT category, COUNT(*) as count, MIN(image) as sample_image, MIN(price) as starting_price
    FROM products
    GROUP BY category
    ORDER BY count DESC, category ASC
  `).all();

  const subcategories = db.prepare(`
    SELECT DISTINCT category, subcategory FROM products ORDER BY category, subcategory
  `).all();

  const brands = db.prepare(`
    SELECT brand, COUNT(*) as count FROM products GROUP BY brand ORDER BY count DESC, brand ASC
  `).all();

  const priceStats = db.prepare(`
    SELECT MIN(price) as min_price, MAX(price) as max_price FROM products
  `).get();

  const coupons = db.prepare(`SELECT code, description, min_order, prime_only FROM coupons WHERE active = 1`).all();

  res.json({ categories, subcategories, brands, priceStats, coupons });
});

productsRouter.get('/autocomplete', (req, res) => {
  const q = String(req.query.q || '').trim();
  const category = String(req.query.category || '').trim();

  if (!q) {
    const trending = db.prepare(`
      SELECT id, slug, title, category, price, rating, image, is_prime
      FROM products
      ORDER BY sold_count DESC
      LIMIT 5
    `).all();
    res.json({ categories: [], products: trending, suggestions: ['16-core ARM laptop', 'noise cancelling headphones', '4K OLED monitor', 'espresso machine', 'handheld gaming OLED'] });
    return;
  }

  const pattern = `%${q}%`;
  const params: (string | number)[] = [pattern, pattern, pattern, pattern];
  let catFilter = '';
  if (category && category !== 'All') {
    catFilter = ' AND category = ?';
    params.push(category);
  }

  const rows = db.prepare(`
    SELECT id, slug, title, brand, category, subcategory, price, original_price, rating, image, is_prime
    FROM products
    WHERE (title LIKE ? OR brand LIKE ? OR category LIKE ? OR subcategory LIKE ?)${catFilter}
    ORDER BY is_best_seller DESC, sold_count DESC
    LIMIT 6
  `).all(...params);

  const matchedCategories = db.prepare(`
    SELECT DISTINCT category, subcategory
    FROM products
    WHERE category LIKE ? OR subcategory LIKE ? OR title LIKE ?
    LIMIT 4
  `).all(pattern, pattern, pattern);

  res.json({ categories: matchedCategories, products: rows, suggestions: [] });
});

productsRouter.get('/', (req, res) => {
  const {
    q,
    category,
    subcategory,
    brand,
    minPrice,
    maxPrice,
    minRating,
    primeOnly,
    dealsOnly,
    bestSellers,
    armChoice,
    subscribeSave,
    ids,
    sort = 'featured',
    limit
  } = req.query as Record<string, string | undefined>;

  const where: string[] = ['1=1'];
  const params: (string | number)[] = [];

  if (ids) {
    const parsedIds = ids
      .split(',')
      .map((x) => Number(x.trim()))
      .filter((n) => Number.isInteger(n) && n > 0);
    if (parsedIds.length > 0) {
      where.push(`id IN (${parsedIds.map(() => '?').join(',')})`);
      params.push(...parsedIds);
    } else {
      res.json({ products: [], total: 0 });
      return;
    }
  }

  if (q && q.trim()) {
    const terms = q.trim().split(/\s+/).slice(0, 5);
    for (const term of terms) {
      const p = `%${term}%`;
      where.push(`(title LIKE ? OR subtitle LIKE ? OR brand LIKE ? OR category LIKE ? OR subcategory LIKE ? OR description LIKE ?)`);
      params.push(p, p, p, p, p, p);
    }
  }

  if (category && category !== 'All') {
    where.push(`category = ?`);
    params.push(category);
  }
  if (subcategory) {
    where.push(`subcategory = ?`);
    params.push(subcategory);
  }
  if (brand) {
    const brandList = brand.split(',').map((b) => b.trim()).filter(Boolean);
    if (brandList.length > 0) {
      where.push(`brand IN (${brandList.map(() => '?').join(',')})`);
      params.push(...brandList);
    }
  }
  if (minPrice && !Number.isNaN(Number(minPrice))) {
    where.push(`price >= ?`);
    params.push(Number(minPrice));
  }
  if (maxPrice && !Number.isNaN(Number(maxPrice))) {
    where.push(`price <= ?`);
    params.push(Number(maxPrice));
  }
  if (minRating && !Number.isNaN(Number(minRating))) {
    where.push(`rating >= ?`);
    params.push(Number(minRating));
  }
  if (primeOnly === 'true' || primeOnly === '1') {
    where.push(`is_prime = 1`);
  }
  if (dealsOnly === 'true' || dealsOnly === '1') {
    where.push(`is_deal = 1`);
  }
  if (bestSellers === 'true' || bestSellers === '1') {
    where.push(`is_best_seller = 1`);
  }
  if (armChoice === 'true' || armChoice === '1') {
    where.push(`is_arm_choice = 1`);
  }
  if (subscribeSave === 'true' || subscribeSave === '1') {
    where.push(`subscribe_save_eligible = 1`);
  }

  let orderBy = 'is_arm_choice DESC, is_best_seller DESC, sold_count DESC';
  switch (sort) {
    case 'price_asc':
      orderBy = 'price ASC';
      break;
    case 'price_desc':
      orderBy = 'price DESC';
      break;
    case 'rating':
      orderBy = 'rating DESC, review_count DESC';
      break;
    case 'newest':
      orderBy = 'id DESC';
      break;
    case 'bestselling':
      orderBy = 'sold_count DESC';
      break;
    case 'discount':
      orderBy = '((original_price - price) / original_price) DESC';
      break;
  }

  const limitClause = limit && Number(limit) > 0 ? ` LIMIT ${Math.min(Number(limit), 100)}` : '';
  const sql = `SELECT * FROM products WHERE ${where.join(' AND ')} ORDER BY ${orderBy}${limitClause}`;
  const rows = db.prepare(sql).all(...params) as unknown as RawProductRow[];
  const products = rows.map(hydrateProduct);

  res.json({ products, total: products.length });
});

productsRouter.get('/:slugOrId', (req, res) => {
  const { slugOrId } = req.params;
  const isNumeric = /^\d+$/.test(slugOrId);
  const row = (
    isNumeric
      ? db.prepare(`SELECT * FROM products WHERE id = ?`).get(Number(slugOrId))
      : db.prepare(`SELECT * FROM products WHERE slug = ?`).get(slugOrId)
  ) as RawProductRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Product not found in ARM Store catalog.' });
    return;
  }

  const product = hydrateProduct(row);

  const offers = db.prepare(`SELECT * FROM product_offers WHERE product_id = ? ORDER BY price ASC`).all(row.id);

  const similarRows = db.prepare(`
    SELECT * FROM products
    WHERE category = ? AND id != ?
    ORDER BY rating DESC, sold_count DESC
    LIMIT 4
  `).all(row.category, row.id) as unknown as RawProductRow[];

  const bundleRows = db.prepare(`
    SELECT * FROM products
    WHERE id != ? AND price <= ?
    ORDER BY CASE WHEN category = ? THEN 0 ELSE 1 END, is_arm_choice DESC, sold_count DESC
    LIMIT 2
  `).all(row.id, Math.max(row.price * 0.65, 160), row.category) as unknown as RawProductRow[];

  const reviews = db.prepare(`
    SELECT * FROM reviews WHERE product_id = ? ORDER BY helpful_count DESC, id DESC
  `).all(row.id) as { rating: number }[];

  const breakdown: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const r of reviews) {
    breakdown[r.rating] = (breakdown[r.rating] || 0) + 1;
  }

  const rawQuestions = db.prepare(`
    SELECT * FROM questions WHERE product_id = ? ORDER BY votes DESC, id DESC
  `).all(row.id) as { id: number; question: string; author_name: string; votes: number; created_at: string }[];

  const ansStmt = db.prepare(`SELECT * FROM answers WHERE question_id = ? ORDER BY is_seller DESC, id ASC`);
  const questions = rawQuestions.map((q) => ({
    ...q,
    answers: ansStmt.all(q.id)
  }));

  res.json({
    product,
    offers,
    similarProducts: similarRows.map(hydrateProduct),
    frequentlyBoughtTogether: bundleRows.map(hydrateProduct),
    reviews,
    ratingBreakdown: breakdown,
    questions
  });
});
