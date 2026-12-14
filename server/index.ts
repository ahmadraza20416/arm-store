import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { createApp } from './app.ts';

const app = createApp();
const PORT = Number(process.env.PORT || 3001);

// Serve static SPA build in production
const distPath = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '127.0.0.1', () => {
  console.log(`[ARM Store API] Running on http://127.0.0.1:${PORT}`);
});
