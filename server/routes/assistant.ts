import { Router } from 'express';
import { db } from '../db.ts';
import { hydrateProduct, type RawProductRow } from './products.ts';

export const assistantRouter = Router();

assistantRouter.post('/', (req, res) => {
  const { message, currentProductId } = req.body as { message?: string; currentProductId?: number };
  const text = (message || '').trim();
  if (!text) {
    res.status(400).json({ error: 'Ask ARM Assist anything about products, deals, specs, or gift ideas.' });
    return;
  }

  const lower = text.toLowerCase();

  // 1. Contextual Product Detail Page Q&A ("Is this worth it?", "Summarize reviews", "Warranty / specs")
  if (currentProductId) {
    const currentRow = db.prepare(`SELECT * FROM products WHERE id = ?`).get(Number(currentProductId)) as RawProductRow | undefined;
    if (
      currentRow &&
      (lower.includes('this') ||
        lower.includes('worth') ||
        lower.includes('review') ||
        lower.includes('spec') ||
        lower.includes('battery') ||
        lower.includes('warranty') ||
        lower.includes('compare'))
    ) {
      const p = hydrateProduct(currentRow);
      const savings = p.original_price > p.price ? `$${(p.original_price - p.price).toFixed(2)} (${p.discount_percent}% off)` : 'competitive Everyday Low Price';
      const similar = (
        db.prepare(`SELECT * FROM products WHERE category = ? AND id != ? ORDER BY rating DESC LIMIT 2`).all(p.category, p.id) as unknown as RawProductRow[]
      ).map(hydrateProduct);

      const specSummary = Object.entries(p.specs)
        .slice(0, 4)
        .map(([k, v]) => `${k}: ${v}`)
        .join(' • ');

      res.json({
        reply: `Here is my breakdown of **${p.title.split('—')[0].trim()}** ($${p.price.toFixed(2)}, saving ${savings}):\n\n• **Customer Verdict:** Rated **${p.rating}/5.0** across verified buyers who praise its build quality, reliability, and fast ARM Prime delivery.\n• **Key Specs:** ${specSummary || p.subtitle}\n• **Guarantee:** Ships ${p.fulfilled_by_arm ? 'Fulfilled by ARM' : `from ${p.seller_name}`} with 30-day free returns${p.subscribe_save_eligible ? ' and an extra 10% Subscribe & Save option' : ''}.\n\nI also pulled two top-rated alternatives in **${p.category}** below if you want to compare side-by-side:`,
        products: [p, ...similar],
        suggestedPrompts: ['Show today\'s best Lightning Deals', 'Best gifts under $150', 'How does ARM Prime work?']
      });
      return;
    }
  }

  // 2. ARM Prime / Coupons / Returns Help
  if (lower.includes('prime') || lower.includes('coupon') || lower.includes('promo') || lower.includes('shipping')) {
    const primePicks = (
      db.prepare(`SELECT * FROM products WHERE is_prime = 1 AND is_arm_choice = 1 ORDER BY sold_count DESC LIMIT 3`).all() as unknown as RawProductRow[]
    ).map(hydrateProduct);

    res.json({
      reply: `**ARM Prime & Savings Guide:**\n\n• **ARM Prime Perks:** Unlimited FREE Overnight Delivery with zero minimum order, exclusive **PRIME20** (20% off orders $150+), and ARM Day eco-consolidated delivery.\n• **Active Storewide Coupons:** Try **ARM10** (10% off $50+), **WELCOME15** ($15 off $75+), or **SILICON50** ($50 off $500+).\n• **Gift Cards:** Redeem codes like **ARM-GIFT-50** in your Account Wallet.\n\nHere are 3 top **ARM's Choice** Prime items ready for overnight dispatch:`,
      products: primePicks,
      suggestedPrompts: ['Show Lightning Deals', 'Top laptops & monitors', 'Best smart home upgrades under $200']
    });
    return;
  }

  // 3. Budget + Keyword Discovery ("under $200", "headphones", "laptop", "deals", "gift")
  const budgetMatch = lower.match(/(?:under|below|less than|max|around)\s*\$?\s*(\d+)/);
  const maxBudget = budgetMatch ? Number(budgetMatch[1]) : null;

  const isDealQuery = lower.includes('deal') || lower.includes('sale') || lower.includes('discount');

  const stopWords = new Set([
    'what', 'which', 'show', 'find', 'give', 'best', 'top', 'good', 'great', 'recommend', 'me', 'for', 'the', 'a', 'an',
    'under', 'below', 'less', 'than', 'around', 'with', 'need', 'want', 'looking', 'buy', 'some', 'items', 'products', 'gift', 'gifts'
  ]);
  const keywords = lower
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w) && !/^\d+$/.test(w));

  const where: string[] = ['1=1'];
  const params: (string | number)[] = [];

  if (maxBudget) {
    where.push(`price <= ?`);
    params.push(maxBudget);
  }
  if (isDealQuery) {
    where.push(`is_deal = 1`);
  }

  if (keywords.length > 0) {
    const kwClauses = keywords.map(
      () => `(title LIKE ? OR subtitle LIKE ? OR category LIKE ? OR subcategory LIKE ? OR brand LIKE ? OR description LIKE ?)`
    );
    where.push(`(${kwClauses.join(' OR ')})`);
    for (const kw of keywords) {
      const stem = kw.endsWith('s') && kw.length > 4 ? kw.slice(0, -1) : kw;
      const pat = `%${stem}%`;
      params.push(pat, pat, pat, pat, pat, pat);
    }
  }

  let matched = (
    db.prepare(`
      SELECT * FROM products
      WHERE ${where.join(' AND ')}
      ORDER BY is_arm_choice DESC, rating DESC, sold_count DESC
      LIMIT 4
    `).all(...params) as unknown as RawProductRow[]
  ).map(hydrateProduct);

  if (matched.length === 0) {
    matched = (
      db.prepare(`
        SELECT * FROM products
        ${maxBudget ? 'WHERE price <= ?' : ''}
        ORDER BY is_best_seller DESC, rating DESC
        LIMIT 4
      `).all(...(maxBudget ? [maxBudget] : [])) as unknown as RawProductRow[]
    ).map(hydrateProduct);
  }

  const budgetNote = maxBudget ? ` under **$${maxBudget}**` : '';
  const dealNote = isDealQuery ? ' currently running live **Lightning Deals**' : '';

  res.json({
    reply: `I searched the ARM Store catalog${budgetNote}${dealNote} and curated the **top ${matched.length} recommendations** based on verified buyer ratings, value, and ARM Prime overnight availability:`,
    products: matched,
    suggestedPrompts: [
      'Show today\'s Lightning Deals',
      'Best gifts under $100',
      'Compare workstations & laptops',
      'What coupon codes are active?'
    ]
  });
});
