import express from 'express';
import { ensureSeeded } from './seed.ts';
import { authRouter } from './routes/auth.ts';
import { productsRouter } from './routes/products.ts';
import { trustRouter } from './routes/trust.ts';
import { cartRouter } from './routes/cart.ts';
import { ordersRouter } from './routes/orders.ts';
import { assistantRouter } from './routes/assistant.ts';
import { adminRouter } from './routes/admin.ts';
import { extrasRouter } from './routes/extras.ts';

export function createApp() {
  ensureSeeded();

  const app = express();

  app.use(express.json({ limit: '2mb' }));

  app.use((req, _res, next) => {
    if (req.url.startsWith('/.netlify/functions/api')) {
      req.url = req.url.replace(/^\/\.netlify\/functions\/api(?=\/|$|\?)/, '/api');
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'ARM Store Enterprise API', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/products', productsRouter);
  app.use('/api', trustRouter);
  app.use('/api/cart', cartRouter);
  app.use('/api', ordersRouter);
  app.use('/api/assistant', assistantRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api', extrasRouter);

  return app;
}
