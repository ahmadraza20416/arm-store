import { Router } from 'express';
import { db } from '../db.ts';
import { requireAuth } from '../auth.ts';

export const cartRouter = Router();

export interface HydratedCartItem {
  id: number;
  product_id: number;
  slug: string;
  title: string;
  brand: string;
  image: string;
  stock: number;
  is_prime: boolean;
  subscribe_save_eligible: boolean;
  base_price: number;
  effective_unit_price: number;
  original_price: number;
  quantity: number;
  selected: boolean;
  saved_for_later: boolean;
  is_subscription: boolean;
  subscription_interval: string;
  selected_variant: string;
  seller_name: string;
}

export function getCartState(userId: number, isPrime: boolean) {
  const rows = db.prepare(`
    SELECT
      ci.id,
      ci.product_id,
      ci.quantity,
      ci.selected,
      ci.saved_for_later,
      ci.is_subscription,
      ci.subscription_interval,
      ci.selected_variant,
      ci.seller_name,
      ci.unit_price_override,
      p.slug,
      p.title,
      p.brand,
      p.image,
      p.price,
      p.original_price,
      p.stock,
      p.is_prime,
      p.subscribe_save_eligible
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    WHERE ci.user_id = ?
    ORDER BY ci.id DESC
  `).all(userId) as Record<string, unknown>[];

  const allItems: HydratedCartItem[] = rows.map((r) => {
    const base = typeof r.unit_price_override === 'number' ? r.unit_price_override : Number(r.price);
    const isSub = Boolean(r.is_subscription);
    const effective = isSub ? Number((base * 0.9).toFixed(2)) : base;
    return {
      id: Number(r.id),
      product_id: Number(r.product_id),
      slug: String(r.slug),
      title: String(r.title),
      brand: String(r.brand),
      image: String(r.image),
      stock: Number(r.stock),
      is_prime: Boolean(r.is_prime),
      subscribe_save_eligible: Boolean(r.subscribe_save_eligible),
      base_price: base,
      effective_unit_price: effective,
      original_price: Number(r.original_price),
      quantity: Number(r.quantity),
      selected: Boolean(r.selected),
      saved_for_later: Boolean(r.saved_for_later),
      is_subscription: isSub,
      subscription_interval: String(r.subscription_interval || 'Every 1 month'),
      selected_variant: String(r.selected_variant || ''),
      seller_name: String(r.seller_name || 'ARM Retail Direct')
    };
  });

  const activeItems = allItems.filter((i) => !i.saved_for_later);
  const savedItems = allItems.filter((i) => i.saved_for_later);

  let selectedItemCount = 0;
  let totalCartQuantity = 0;
  let subtotal = 0;
  let subscriptionSavings = 0;

  for (const item of activeItems) {
    totalCartQuantity += item.quantity;
    if (item.selected) {
      selectedItemCount += item.quantity;
      subtotal += item.effective_unit_price * item.quantity;
      if (item.is_subscription) {
        subscriptionSavings += (item.base_price - item.effective_unit_price) * item.quantity;
      }
    }
  }

  subtotal = Number(subtotal.toFixed(2));
  subscriptionSavings = Number(subscriptionSavings.toFixed(2));
  const freeShippingThreshold = 35;
  const qualifiesFreeShipping = isPrime || subtotal >= freeShippingThreshold;
  const shippingFee = subtotal === 0 ? 0 : qualifiesFreeShipping ? 0 : 6.99;

  return {
    activeItems,
    savedItems,
    summary: {
      totalCartQuantity,
      selectedItemCount,
      subtotal,
      subscriptionSavings,
      shippingFee,
      freeShippingThreshold,
      amountToFreeShipping: isPrime ? 0 : Math.max(0, Number((freeShippingThreshold - subtotal).toFixed(2)))
    }
  };
}

cartRouter.get('/', requireAuth, (req, res) => {
  res.json(getCartState(req.user!.id, Boolean(req.user!.is_prime)));
});

cartRouter.post('/', requireAuth, (req, res) => {
  const { items, product_id, quantity = 1, is_subscription = false, subscription_interval = 'Every 1 month', selected_variant = '', seller_name, unit_price_override } =
    req.body as {
      items?: {
        product_id: number;
        quantity?: number;
        is_subscription?: boolean;
        subscription_interval?: string;
        selected_variant?: string;
        seller_name?: string;
        unit_price_override?: number;
      }[];
      product_id?: number;
      quantity?: number;
      is_subscription?: boolean;
      subscription_interval?: string;
      selected_variant?: string;
      seller_name?: string;
      unit_price_override?: number;
    };

  const batch = items && Array.isArray(items)
    ? items
    : product_id
    ? [{ product_id, quantity, is_subscription, subscription_interval, selected_variant, seller_name, unit_price_override }]
    : [];

  if (batch.length === 0) {
    res.status(400).json({ error: 'No product specified to add to cart.' });
    return;
  }

  for (const entry of batch) {
    const prod = db.prepare(`SELECT id, stock, seller_name, variants_json FROM products WHERE id = ?`).get(entry.product_id) as
      | { id: number; stock: number; seller_name: string; variants_json: string }
      | undefined;
    if (!prod) continue;

    let resolvedVariant = entry.selected_variant || '';
    if (!resolvedVariant) {
      const parsedVars = JSON.parse(prod.variants_json || '[]') as { name: string; options: string[] }[];
      resolvedVariant = parsedVars.map((v) => v.options[0]).filter(Boolean).join(' / ');
    }
    const resolvedSeller = entry.seller_name || prod.seller_name;
    const isSub = entry.is_subscription ? 1 : 0;
    const qty = Math.max(1, Math.min(Number(entry.quantity || 1), Math.max(1, prod.stock)));

    const existing = db.prepare(`
      SELECT id, quantity FROM cart_items
      WHERE user_id = ? AND product_id = ? AND saved_for_later = 0 AND is_subscription = ? AND selected_variant = ? AND seller_name = ?
    `).get(req.user!.id, prod.id, isSub, resolvedVariant, resolvedSeller) as { id: number; quantity: number } | undefined;

    if (existing) {
      const nextQty = Math.min(existing.quantity + qty, Math.max(1, prod.stock));
      db.prepare(`UPDATE cart_items SET quantity = ?, selected = 1 WHERE id = ?`).run(nextQty, existing.id);
    } else {
      db.prepare(`
        INSERT INTO cart_items (user_id, product_id, quantity, selected, saved_for_later, is_subscription, subscription_interval, selected_variant, seller_name, unit_price_override)
        VALUES (?, ?, ?, 1, 0, ?, ?, ?, ?, ?)
      `).run(
        req.user!.id,
        prod.id,
        qty,
        isSub,
        entry.subscription_interval || 'Every 1 month',
        resolvedVariant,
        resolvedSeller,
        typeof entry.unit_price_override === 'number' ? entry.unit_price_override : null
      );
    }
  }

  res.status(201).json(getCartState(req.user!.id, Boolean(req.user!.is_prime)));
});

cartRouter.patch('/:itemId', requireAuth, (req, res) => {
  const itemId = Number(req.params.itemId);
  const existing = db.prepare(`
    SELECT ci.*, p.stock FROM cart_items ci JOIN products p ON p.id = ci.product_id WHERE ci.id = ? AND ci.user_id = ?
  `).get(itemId, req.user!.id) as Record<string, unknown> | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Cart item not found.' });
    return;
  }

  const { quantity, selected, saved_for_later, is_subscription, subscription_interval } = req.body as {
    quantity?: number;
    selected?: boolean;
    saved_for_later?: boolean;
    is_subscription?: boolean;
    subscription_interval?: string;
  };

  if (typeof quantity === 'number' && quantity <= 0) {
    db.prepare(`DELETE FROM cart_items WHERE id = ?`).run(itemId);
    res.json(getCartState(req.user!.id, Boolean(req.user!.is_prime)));
    return;
  }

  const nextQty = typeof quantity === 'number' ? Math.min(quantity, Math.max(1, Number(existing.stock))) : Number(existing.quantity);
  const nextSelected = typeof selected === 'boolean' ? (selected ? 1 : 0) : Number(existing.selected);
  const nextSaved = typeof saved_for_later === 'boolean' ? (saved_for_later ? 1 : 0) : Number(existing.saved_for_later);
  const nextSub = typeof is_subscription === 'boolean' ? (is_subscription ? 1 : 0) : Number(existing.is_subscription);
  const nextInterval = subscription_interval || String(existing.subscription_interval);

  db.prepare(`
    UPDATE cart_items
    SET quantity = ?, selected = ?, saved_for_later = ?, is_subscription = ?, subscription_interval = ?
    WHERE id = ? AND user_id = ?
  `).run(nextQty, nextSelected, nextSaved, nextSub, nextInterval, itemId, req.user!.id);

  res.json(getCartState(req.user!.id, Boolean(req.user!.is_prime)));
});

cartRouter.post('/select-all', requireAuth, (req, res) => {
  const { selected } = req.body as { selected?: boolean };
  db.prepare(`UPDATE cart_items SET selected = ? WHERE user_id = ? AND saved_for_later = 0`).run(selected ? 1 : 0, req.user!.id);
  res.json(getCartState(req.user!.id, Boolean(req.user!.is_prime)));
});

cartRouter.delete('/:itemId', requireAuth, (req, res) => {
  db.prepare(`DELETE FROM cart_items WHERE id = ? AND user_id = ?`).run(Number(req.params.itemId), req.user!.id);
  res.json(getCartState(req.user!.id, Boolean(req.user!.is_prime)));
});

cartRouter.post('/coupon', requireAuth, (req, res) => {
  const { code, subtotalOverride } = req.body as { code?: string; subtotalOverride?: number };
  if (!code?.trim()) {
    res.status(400).json({ error: 'Please enter a promo or coupon code.' });
    return;
  }

  const normalized = code.trim().toUpperCase();
  const coupon = db.prepare(`SELECT * FROM coupons WHERE code = ? AND active = 1`).get(normalized) as
    | { code: string; description: string; discount_type: string; discount_value: number; min_order: number; prime_only: number }
    | undefined;

  if (!coupon) {
    res.status(404).json({ error: 'Promo code not recognized. Try ARM10, WELCOME15, PRIME20, or SILICON50.' });
    return;
  }

  if (coupon.prime_only && !req.user!.is_prime) {
    res.status(403).json({ error: `${coupon.code} is exclusive to ARM Prime members. Upgrade to ARM Prime to unlock!` });
    return;
  }

  const cart = getCartState(req.user!.id, Boolean(req.user!.is_prime));
  const subtotal = typeof subtotalOverride === 'number' ? subtotalOverride : cart.summary.subtotal;

  if (subtotal < coupon.min_order) {
    res.status(400).json({ error: `${coupon.code} requires a minimum subtotal of $${coupon.min_order.toFixed(2)}.` });
    return;
  }

  const discountAmount =
    coupon.discount_type === 'percent'
      ? Number(((subtotal * coupon.discount_value) / 100).toFixed(2))
      : Math.min(subtotal, coupon.discount_value);

  res.json({
    coupon: {
      code: coupon.code,
      description: coupon.description,
      discountAmount
    }
  });
});
