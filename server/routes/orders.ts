import { Router } from 'express';
import { db } from '../db.ts';
import { requireAuth, loadUserById } from '../auth.ts';
import { getCartState } from './cart.ts';

export const ordersRouter = Router();

const ORDER_STAGES = ['Ordered', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'] as const;

ordersRouter.get('/orders', requireAuth, (req, res) => {
  const { q, status } = req.query as { q?: string; status?: string };
  let sql = `SELECT * FROM orders WHERE user_id = ?`;
  const params: (string | number)[] = [req.user!.id];

  if (status && status !== 'All') {
    sql += ` AND status = ?`;
    params.push(status);
  }
  sql += ` ORDER BY id DESC`;

  const rawOrders = db.prepare(sql).all(...params) as Record<string, unknown>[];
  const itemsStmt = db.prepare(`SELECT * FROM order_items WHERE order_id = ?`);

  let orders: (Record<string, unknown> & { shipping_address: unknown; items: unknown[] })[] = rawOrders.map((o) => ({
    ...o,
    shipping_address: JSON.parse(String(o.shipping_address_json || '{}')),
    items: itemsStmt.all(Number(o.id))
  }));

  if (q && q.trim()) {
    const needle = q.trim().toLowerCase();
    orders = orders.filter(
      (o) =>
        String(o.order_number).toLowerCase().includes(needle) ||
        (o.items as { title: string }[]).some((it) => it.title.toLowerCase().includes(needle))
    );
  }

  res.json({ orders });
});

ordersRouter.post('/orders', requireAuth, (req, res) => {
  const {
    addressId,
    customAddress,
    deliverySpeed = 'ARM Prime Overnight',
    paymentMethod = 'Visa •••• 4242',
    couponCode,
    useWallet = false,
    directItem
  } = req.body as {
    addressId?: number;
    customAddress?: Record<string, string>;
    deliverySpeed?: string;
    paymentMethod?: string;
    couponCode?: string;
    useWallet?: boolean;
    directItem?: {
      product_id: number;
      quantity: number;
      selected_variant?: string;
      is_subscription?: boolean;
      subscription_interval?: string;
      seller_name?: string;
      unit_price_override?: number;
    };
  };

  const isPrime = Boolean(req.user!.is_prime);

  // Resolve shipping address
  let resolvedAddress: Record<string, unknown> | undefined;
  if (customAddress && customAddress.street) {
    resolvedAddress = customAddress;
  } else if (addressId) {
    resolvedAddress = db.prepare(`SELECT * FROM addresses WHERE id = ? AND user_id = ?`).get(addressId, req.user!.id) as Record<string, unknown> | undefined;
  } else {
    resolvedAddress = db.prepare(`SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id ASC LIMIT 1`).get(req.user!.id) as Record<string, unknown> | undefined;
  }

  if (!resolvedAddress) {
    res.status(400).json({ error: 'Please select or add a delivery address before placing your order.' });
    return;
  }

  // Resolve items to purchase (1-Click Direct Item OR Selected Cart Items)
  interface CheckoutLine {
    cart_item_id?: number;
    product_id: number;
    title: string;
    image: string;
    brand: string;
    unit_price: number;
    quantity: number;
    selected_variant: string;
    is_subscription: boolean;
    subscription_interval: string;
    seller_name: string;
  }

  const lines: CheckoutLine[] = [];

  if (directItem && directItem.product_id) {
    const p = db.prepare(`SELECT * FROM products WHERE id = ?`).get(directItem.product_id) as Record<string, unknown> | undefined;
    if (!p) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const base = typeof directItem.unit_price_override === 'number' ? directItem.unit_price_override : Number(p.price);
    const unit = directItem.is_subscription ? Number((base * 0.9).toFixed(2)) : base;
    lines.push({
      product_id: Number(p.id),
      title: String(p.title),
      image: String(p.image),
      brand: String(p.brand),
      unit_price: unit,
      quantity: Math.max(1, Number(directItem.quantity || 1)),
      selected_variant: directItem.selected_variant || '',
      is_subscription: Boolean(directItem.is_subscription),
      subscription_interval: directItem.subscription_interval || 'Every 1 month',
      seller_name: directItem.seller_name || String(p.seller_name)
    });
  } else {
    const cart = getCartState(req.user!.id, isPrime);
    const selected = cart.activeItems.filter((i) => i.selected);
    for (const item of selected) {
      lines.push({
        cart_item_id: item.id,
        product_id: item.product_id,
        title: item.title,
        image: item.image,
        brand: item.brand,
        unit_price: item.effective_unit_price,
        quantity: item.quantity,
        selected_variant: item.selected_variant,
        is_subscription: item.is_subscription,
        subscription_interval: item.subscription_interval,
        seller_name: item.seller_name
      });
    }
  }

  if (lines.length === 0) {
    res.status(400).json({ error: 'No selected items to purchase.' });
    return;
  }

  const subtotal = Number(lines.reduce((acc, l) => acc + l.unit_price * l.quantity, 0).toFixed(2));

  // Shipping fee
  let shippingFee = 0;
  if (deliverySpeed === 'ARM Prime Overnight') {
    shippingFee = isPrime ? 0 : 12.99;
  } else if (deliverySpeed === 'ARM Day Consolidated') {
    shippingFee = 0;
  } else {
    shippingFee = isPrime || subtotal >= 35 ? 0 : 6.99;
  }

  // Coupon discount
  let discountAmount = 0;
  let validCouponCode: string | null = null;
  if (couponCode?.trim()) {
    const c = db.prepare(`SELECT * FROM coupons WHERE code = ? AND active = 1`).get(couponCode.trim().toUpperCase()) as
      | { code: string; discount_type: string; discount_value: number; min_order: number; prime_only: number }
      | undefined;
    if (c && (!c.prime_only || isPrime) && subtotal >= c.min_order) {
      validCouponCode = c.code;
      discountAmount =
        c.discount_type === 'percent'
          ? Number(((subtotal * c.discount_value) / 100).toFixed(2))
          : Math.min(subtotal, c.discount_value);
    }
  }

  // ARM Day Consolidated eco-delivery bonus ($3 instant discount)
  if (deliverySpeed === 'ARM Day Consolidated') {
    discountAmount = Number((discountAmount + Math.min(3, subtotal - discountAmount)).toFixed(2));
  }

  const taxable = Math.max(0, subtotal - discountAmount);
  const tax = Number((taxable * 0.08).toFixed(2));
  const preWalletTotal = Number((taxable + shippingFee + tax).toFixed(2));

  const freshUser = loadUserById(req.user!.id)!;
  const walletUsed = useWallet ? Math.min(freshUser.wallet_balance, preWalletTotal) : 0;
  const finalTotal = Number((preWalletTotal - walletUsed).toFixed(2));

  const orderNumber = `ARM-114-${Math.floor(1000000 + Math.random() * 9000000)}-${Math.floor(1000 + Math.random() * 9000)}`;
  const trackingNumber = `ARM-TRK-${Math.floor(10000000 + Math.random() * 90000000)}US`;
  const estimatedDelivery =
    deliverySpeed === 'ARM Prime Overnight'
      ? 'Tomorrow by 10:00 AM'
      : deliverySpeed === 'ARM Day Consolidated'
      ? 'This Friday (ARM Day Eco Delivery)'
      : 'In 3–4 Business Days';

  const ordRes = db.prepare(`
    INSERT INTO orders (
      order_number, user_id, status, subtotal, shipping_fee, tax, discount_amount, wallet_used, total,
      coupon_code, delivery_speed, shipping_address_json, payment_method, tracking_number, estimated_delivery
    ) VALUES (?, ?, 'Confirmed', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    orderNumber,
    req.user!.id,
    subtotal,
    shippingFee,
    tax,
    discountAmount,
    walletUsed,
    finalTotal,
    validCouponCode,
    deliverySpeed,
    JSON.stringify(resolvedAddress),
    walletUsed >= preWalletTotal ? 'ARM Pay Wallet Balance' : paymentMethod,
    trackingNumber,
    estimatedDelivery
  );

  const orderId = Number(ordRes.lastInsertRowid);
  const insItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, title, image, brand, price, quantity, selected_variant, is_subscription, subscription_interval, seller_name)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const line of lines) {
    insItem.run(
      orderId,
      line.product_id,
      line.title,
      line.image,
      line.brand,
      line.unit_price,
      line.quantity,
      line.selected_variant,
      line.is_subscription ? 1 : 0,
      line.is_subscription ? line.subscription_interval : '',
      line.seller_name
    );
    db.prepare(`UPDATE products SET stock = MAX(0, stock - ?), sold_count = sold_count + ? WHERE id = ?`).run(
      line.quantity,
      line.quantity,
      line.product_id
    );
    if (line.cart_item_id) {
      db.prepare(`DELETE FROM cart_items WHERE id = ?`).run(line.cart_item_id);
    }
    if (line.is_subscription) {
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + 30);
      db.prepare(`
        INSERT INTO subscriptions (user_id, product_id, quantity, interval_label, unit_price, status, next_delivery_date)
        VALUES (?, ?, ?, ?, ?, 'Active', ?)
      `).run(
        req.user!.id,
        line.product_id,
        line.quantity,
        line.subscription_interval || 'Every 1 month',
        line.unit_price,
        nextDate.toISOString().slice(0, 10)
      );
    }
  }

  if (walletUsed > 0) {
    db.prepare(`UPDATE users SET wallet_balance = ROUND(MAX(0, wallet_balance - ?), 2) WHERE id = ?`).run(walletUsed, req.user!.id);
  }

  const createdOrder = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(orderId) as Record<string, unknown>;
  const items = db.prepare(`SELECT * FROM order_items WHERE order_id = ?`).all(orderId);

  res.status(201).json({
    order: {
      ...createdOrder,
      shipping_address: JSON.parse(String(createdOrder.shipping_address_json)),
      items
    },
    user: loadUserById(req.user!.id),
    cart: getCartState(req.user!.id, isPrime)
  });
});

ordersRouter.post('/orders/:id/advance', requireAuth, (req, res) => {
  const orderId = Number(req.params.id);
  const order = db.prepare(`SELECT * FROM orders WHERE id = ? AND user_id = ?`).get(orderId, req.user!.id) as
    | { id: number; status: string }
    | undefined;
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const idx = ORDER_STAGES.indexOf(order.status as (typeof ORDER_STAGES)[number]);
  if (idx === -1 || idx >= ORDER_STAGES.length - 1) {
    res.json({ status: order.status });
    return;
  }

  const nextStatus = ORDER_STAGES[idx + 1];
  const nextEta = nextStatus === 'Delivered' ? 'Delivered' : nextStatus === 'Out for Delivery' ? 'Arriving Today by 8:00 PM' : 'In Transit — On Schedule';
  db.prepare(`UPDATE orders SET status = ?, estimated_delivery = ? WHERE id = ?`).run(nextStatus, nextEta, orderId);

  res.json({ status: nextStatus, estimated_delivery: nextEta });
});

ordersRouter.post('/orders/:id/return', requireAuth, (req, res) => {
  const orderId = Number(req.params.id);
  const { reason } = req.body as { reason?: string };
  const order = db.prepare(`SELECT * FROM orders WHERE id = ? AND user_id = ?`).get(orderId, req.user!.id) as
    | { id: number; status: string; total: number; wallet_used: number }
    | undefined;

  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  if (order.status === 'Returned') {
    res.status(400).json({ error: 'This order has already been returned and refunded.' });
    return;
  }

  const refundAmount = Number((order.total + order.wallet_used).toFixed(2));
  db.prepare(`UPDATE orders SET status = 'Returned', return_reason = ?, estimated_delivery = 'Refunded to ARM Wallet' WHERE id = ?`).run(
    reason?.trim() || 'Changed mind / Self-service 30-day return',
    orderId
  );
  db.prepare(`UPDATE users SET wallet_balance = ROUND(wallet_balance + ?, 2) WHERE id = ?`).run(refundAmount, req.user!.id);

  // Restore stock
  const items = db.prepare(`SELECT product_id, quantity FROM order_items WHERE order_id = ?`).all(orderId) as {
    product_id: number | null;
    quantity: number;
  }[];
  for (const it of items) {
    if (it.product_id) {
      db.prepare(`UPDATE products SET stock = stock + ? WHERE id = ?`).run(it.quantity, it.product_id);
    }
  }

  res.json({
    user: loadUserById(req.user!.id),
    refundAmount,
    message: `Return approved! $${refundAmount.toFixed(2)} has been refunded instantly to your ARM Pay Wallet.`
  });
});

// === WISHLISTS ===
ordersRouter.get('/wishlists', requireAuth, (req, res) => {
  const lists = db.prepare(`SELECT * FROM wishlists WHERE user_id = ? ORDER BY is_default DESC, id ASC`).all(req.user!.id) as {
    id: number;
    name: string;
    privacy: string;
    is_default: number;
  }[];

  const itemsStmt = db.prepare(`
    SELECT wi.added_at, p.id, p.slug, p.title, p.brand, p.price, p.original_price, p.rating, p.review_count, p.image, p.is_prime, p.stock
    FROM wishlist_items wi
    JOIN products p ON p.id = wi.product_id
    WHERE wi.wishlist_id = ?
    ORDER BY wi.id DESC
  `);

  const wishlists = lists.map((l) => ({
    ...l,
    is_default: Boolean(l.is_default),
    items: itemsStmt.all(l.id)
  }));

  res.json({ wishlists });
});

ordersRouter.post('/wishlists', requireAuth, (req, res) => {
  const { name, privacy = 'private' } = req.body as { name?: string; privacy?: string };
  if (!name?.trim()) {
    res.status(400).json({ error: 'List name is required.' });
    return;
  }
  db.prepare(`INSERT INTO wishlists (user_id, name, privacy, is_default) VALUES (?, ?, ?, 0)`).run(
    req.user!.id,
    name.trim(),
    privacy === 'public' ? 'public' : 'private'
  );
  const lists = db.prepare(`SELECT * FROM wishlists WHERE user_id = ? ORDER BY is_default DESC, id ASC`).all(req.user!.id);
  res.status(201).json({ wishlists: lists });
});

ordersRouter.delete('/wishlists/:id', requireAuth, (req, res) => {
  db.prepare(`DELETE FROM wishlists WHERE id = ? AND user_id = ? AND is_default = 0`).run(Number(req.params.id), req.user!.id);
  res.json({ ok: true });
});

ordersRouter.post('/wishlists/toggle', requireAuth, (req, res) => {
  const { productId, wishlistId } = req.body as { productId?: number; wishlistId?: number };
  if (!productId) {
    res.status(400).json({ error: 'productId is required.' });
    return;
  }

  let targetList = wishlistId
    ? (db.prepare(`SELECT id, name FROM wishlists WHERE id = ? AND user_id = ?`).get(wishlistId, req.user!.id) as { id: number; name: string } | undefined)
    : (db.prepare(`SELECT id, name FROM wishlists WHERE user_id = ? ORDER BY is_default DESC, id ASC LIMIT 1`).get(req.user!.id) as { id: number; name: string } | undefined);

  if (!targetList) {
    const created = db.prepare(`INSERT INTO wishlists (user_id, name, privacy, is_default) VALUES (?, 'My Shopping List', 'private', 1)`).run(req.user!.id);
    targetList = { id: Number(created.lastInsertRowid), name: 'My Shopping List' };
  }

  const exists = db.prepare(`SELECT id FROM wishlist_items WHERE wishlist_id = ? AND product_id = ?`).get(targetList.id, productId) as { id: number } | undefined;
  if (exists) {
    db.prepare(`DELETE FROM wishlist_items WHERE id = ?`).run(exists.id);
    res.json({ added: false, listName: targetList.name });
  } else {
    db.prepare(`INSERT INTO wishlist_items (wishlist_id, product_id) VALUES (?, ?)`).run(targetList.id, productId);
    res.json({ added: true, listName: targetList.name });
  }
});
