import { Router } from 'express';
import { db } from '../db.ts';
import { hashPassword, verifyPassword, signToken, requireAuth, loadUserById } from '../auth.ts';

export const authRouter = Router();

authRouter.post('/register', (req, res) => {
  const { name, email, password } = req.body as { name?: string; email?: string; password?: string };
  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    res.status(400).json({ error: 'Please provide your full name, a valid email, and a password of at least 6 characters.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const exists = db.prepare(`SELECT id FROM users WHERE email = ?`).get(normalizedEmail);
  if (exists) {
    res.status(409).json({ error: 'An ARM Store account with this email already exists. Please sign in instead.' });
    return;
  }

  const result = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, is_prime, prime_plan, wallet_balance)
    VALUES (?, ?, ?, 'customer', 0, 'none', 25.00)
  `).run(name.trim(), normalizedEmail, hashPassword(password));

  const userId = Number(result.lastInsertRowid);
  db.prepare(`INSERT INTO wishlists (user_id, name, privacy, is_default) VALUES (?, 'My Shopping List', 'private', 1)`).run(userId);
  db.prepare(`
    INSERT INTO addresses (user_id, label, full_name, phone, street, city, state, zip, country, is_locker, is_default)
    VALUES (?, 'Home', ?, '+1 (206) 555-0100', '500 Terry Francois Blvd', 'Seattle', 'WA', '98101', 'United States', 0, 1)
  `).run(userId, name.trim());

  const user = loadUserById(userId);
  res.status(201).json({ token: signToken(userId), user });
});

authRouter.post('/login', (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    res.status(400).json({ error: 'Please enter both email and password.' });
    return;
  }

  const row = db.prepare(`SELECT id, password_hash FROM users WHERE email = ?`).get(email.trim().toLowerCase()) as
    | { id: number; password_hash: string }
    | undefined;

  if (!row || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ error: 'Incorrect email or password. Try again or use a 1-Click Demo Persona.' });
    return;
  }

  const user = loadUserById(row.id);
  res.json({ token: signToken(row.id), user });
});

authRouter.post('/demo', (req, res) => {
  const { persona } = req.body as { persona?: 'shopper' | 'admin' };
  const targetEmail = persona === 'admin' ? 'admin@armstore.com' : 'alex@armstore.com';
  const row = db.prepare(`SELECT id FROM users WHERE email = ?`).get(targetEmail) as { id: number } | undefined;
  if (!row) {
    res.status(404).json({ error: 'Demo account not found.' });
    return;
  }
  const user = loadUserById(row.id);
  res.json({ token: signToken(row.id), user });
});

authRouter.get('/me', requireAuth, (req, res) => {
  const addresses = db.prepare(`SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id ASC`).all(req.user!.id);
  const availableGiftCards = db.prepare(`SELECT code, amount FROM gift_cards WHERE is_redeemed = 0`).all();
  res.json({ user: req.user, addresses, availableGiftCards });
});

authRouter.patch('/location', requireAuth, (req, res) => {
  const { city, zip } = req.body as { city?: string; zip?: string };
  if (!city?.trim() || !zip?.trim()) {
    res.status(400).json({ error: 'City and ZIP/Postal code are required.' });
    return;
  }
  db.prepare(`UPDATE users SET default_city = ?, default_zip = ? WHERE id = ?`).run(city.trim(), zip.trim(), req.user!.id);
  res.json({ user: loadUserById(req.user!.id) });
});

authRouter.post('/addresses', requireAuth, (req, res) => {
  const { label, full_name, phone, street, city, state, zip, country, is_locker, is_default } = req.body as Record<string, unknown>;
  if (!full_name || !street || !city || !zip) {
    res.status(400).json({ error: 'Full name, street address, city, and postal code are required.' });
    return;
  }
  if (is_default) {
    db.prepare(`UPDATE addresses SET is_default = 0 WHERE user_id = ?`).run(req.user!.id);
  }
  db.prepare(`
    INSERT INTO addresses (user_id, label, full_name, phone, street, city, state, zip, country, is_locker, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    req.user!.id,
    String(label || 'Home'),
    String(full_name),
    String(phone || '+1 (206) 555-0199'),
    String(street),
    String(city),
    String(state || 'WA'),
    String(zip),
    String(country || 'United States'),
    is_locker ? 1 : 0,
    is_default ? 1 : 0
  );
  const addresses = db.prepare(`SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id ASC`).all(req.user!.id);
  res.status(201).json({ addresses });
});

authRouter.patch('/addresses/:id/default', requireAuth, (req, res) => {
  const addrId = Number(req.params.id);
  db.prepare(`UPDATE addresses SET is_default = 0 WHERE user_id = ?`).run(req.user!.id);
  db.prepare(`UPDATE addresses SET is_default = 1 WHERE id = ? AND user_id = ?`).run(addrId, req.user!.id);
  const addresses = db.prepare(`SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id ASC`).all(req.user!.id);
  res.json({ addresses });
});

authRouter.delete('/addresses/:id', requireAuth, (req, res) => {
  db.prepare(`DELETE FROM addresses WHERE id = ? AND user_id = ?`).run(Number(req.params.id), req.user!.id);
  const addresses = db.prepare(`SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id ASC`).all(req.user!.id);
  res.json({ addresses });
});

authRouter.post('/prime', requireAuth, (req, res) => {
  const { plan } = req.body as { plan?: 'monthly' | 'annual' | 'none' };
  const active = plan === 'monthly' || plan === 'annual' ? 1 : 0;
  const resolvedPlan = active ? plan! : 'none';
  db.prepare(`UPDATE users SET is_prime = ?, prime_plan = ? WHERE id = ?`).run(active, resolvedPlan, req.user!.id);
  res.json({
    user: loadUserById(req.user!.id),
    message: active ? `Welcome to ARM Prime (${resolvedPlan})! Overnight shipping & Prime coupons unlocked.` : 'ARM Prime membership paused.'
  });
});

authRouter.post('/gift-cards/redeem', requireAuth, (req, res) => {
  const { code, topUpAmount } = req.body as { code?: string; topUpAmount?: number };
  if (typeof topUpAmount === 'number' && topUpAmount > 0 && topUpAmount <= 2000) {
    db.prepare(`UPDATE users SET wallet_balance = ROUND(wallet_balance + ?, 2) WHERE id = ?`).run(topUpAmount, req.user!.id);
    res.json({
      user: loadUserById(req.user!.id),
      message: `Added $${topUpAmount.toFixed(2)} to your ARM Pay Wallet balance.`
    });
    return;
  }

  if (!code?.trim()) {
    res.status(400).json({ error: 'Enter a valid ARM Gift Card claim code.' });
    return;
  }

  const normalized = code.trim().toUpperCase();
  const card = db.prepare(`SELECT * FROM gift_cards WHERE code = ?`).get(normalized) as
    | { code: string; amount: number; is_redeemed: number }
    | undefined;

  if (!card) {
    res.status(404).json({ error: 'Invalid gift card claim code. Try ARM-GIFT-50 or ARM-GIFT-100.' });
    return;
  }
  if (card.is_redeemed) {
    res.status(400).json({ error: 'This gift card has already been redeemed.' });
    return;
  }

  db.prepare(`UPDATE gift_cards SET is_redeemed = 1, redeemed_by = ?, redeemed_at = datetime('now') WHERE code = ?`).run(
    req.user!.id,
    normalized
  );
  db.prepare(`UPDATE users SET wallet_balance = ROUND(wallet_balance + ?, 2) WHERE id = ?`).run(card.amount, req.user!.id);
  const availableGiftCards = db.prepare(`SELECT code, amount FROM gift_cards WHERE is_redeemed = 0`).all();

  res.json({
    user: loadUserById(req.user!.id),
    availableGiftCards,
    message: `Success! $${card.amount.toFixed(2)} Gift Card credited to your ARM Wallet.`
  });
});
