import { Router } from 'express';
import { db } from '../db.ts';
import { requireAuth } from '../auth.ts';

export const trustRouter = Router();

trustRouter.post('/products/:id/reviews', requireAuth, (req, res) => {
  const productId = Number(req.params.id);
  const { rating, title, comment, variant_label } = req.body as {
    rating?: number;
    title?: string;
    comment?: string;
    variant_label?: string;
  };

  const numRating = Number(rating);
  if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5 || !title?.trim() || !comment?.trim()) {
    res.status(400).json({ error: 'Please provide a star rating (1–5), review headline, and detailed review.' });
    return;
  }

  // Check if user previously ordered this product for Verified Purchase badge
  const purchased = db.prepare(`
    SELECT oi.id
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    WHERE o.user_id = ? AND oi.product_id = ?
    LIMIT 1
  `).get(req.user!.id, productId);

  db.prepare(`
    INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified_purchase, helpful_count, variant_label)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
  `).run(
    productId,
    req.user!.id,
    req.user!.name,
    numRating,
    title.trim(),
    comment.trim(),
    purchased ? 1 : 0,
    variant_label?.trim() || 'Standard Edition'
  );

  const stats = db.prepare(`
    SELECT ROUND(AVG(rating), 1) as avg_rating, COUNT(*) as total_reviews
    FROM reviews
    WHERE product_id = ?
  `).get(productId) as { avg_rating: number; total_reviews: number };

  db.prepare(`UPDATE products SET rating = ?, review_count = ? WHERE id = ?`).run(
    stats.avg_rating || 5,
    stats.total_reviews,
    productId
  );

  const reviews = db.prepare(`SELECT * FROM reviews WHERE product_id = ? ORDER BY id DESC`).all(productId);
  res.status(201).json({ reviews, stats });
});

trustRouter.post('/reviews/:id/helpful', (req, res) => {
  const reviewId = Number(req.params.id);
  db.prepare(`UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = ?`).run(reviewId);
  const updated = db.prepare(`SELECT id, helpful_count FROM reviews WHERE id = ?`).get(reviewId);
  res.json({ review: updated });
});

trustRouter.post('/products/:id/questions', requireAuth, (req, res) => {
  const productId = Number(req.params.id);
  const { question } = req.body as { question?: string };
  if (!question?.trim() || question.trim().length < 6) {
    res.status(400).json({ error: 'Please enter a clear question of at least 6 characters.' });
    return;
  }

  db.prepare(`
    INSERT INTO questions (product_id, user_id, author_name, question, votes)
    VALUES (?, ?, ?, ?, 1)
  `).run(productId, req.user!.id, req.user!.name, question.trim());

  const rawQuestions = db.prepare(`SELECT * FROM questions WHERE product_id = ? ORDER BY id DESC`).all(productId) as { id: number }[];
  const ansStmt = db.prepare(`SELECT * FROM answers WHERE question_id = ? ORDER BY is_seller DESC, id ASC`);
  const questions = rawQuestions.map((q) => ({ ...q, answers: ansStmt.all(q.id) }));

  res.status(201).json({ questions });
});

trustRouter.post('/questions/:id/answers', requireAuth, (req, res) => {
  const questionId = Number(req.params.id);
  const { answer } = req.body as { answer?: string };
  if (!answer?.trim()) {
    res.status(400).json({ error: 'Please write an answer before submitting.' });
    return;
  }

  const isSeller = req.user!.role === 'admin' ? 1 : 0;
  const authorLabel = isSeller ? `${req.user!.name}` : `${req.user!.name} (Community Member)`;
  db.prepare(`
    INSERT INTO answers (question_id, user_id, author_name, is_seller, answer)
    VALUES (?, ?, ?, ?, ?)
  `).run(questionId, req.user!.id, authorLabel, isSeller, answer.trim());

  const qRow = db.prepare(`SELECT product_id FROM questions WHERE id = ?`).get(questionId) as { product_id: number } | undefined;
  if (!qRow) {
    res.status(404).json({ error: 'Question not found.' });
    return;
  }

  const rawQuestions = db.prepare(`SELECT * FROM questions WHERE product_id = ? ORDER BY votes DESC, id DESC`).all(qRow.product_id) as { id: number }[];
  const ansStmt = db.prepare(`SELECT * FROM answers WHERE question_id = ? ORDER BY is_seller DESC, id ASC`);
  const questions = rawQuestions.map((q) => ({ ...q, answers: ansStmt.all(q.id) }));

  res.status(201).json({ questions });
});
