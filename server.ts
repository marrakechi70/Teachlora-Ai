import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { evaluateEnvironmentConfig } from './src/engine/providerPolicy.ts';
import { createProviderRouter } from './src/server/providerRoutes.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

async function createServer() {
  const app = express();
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', createProviderRouter());

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    const { defaultMode, defaultMonthlyBudgetUsd } = evaluateEnvironmentConfig(process.env);
    console.log(
      `Teachlora AI Prompt Generator Ultimate 2027 running on http://0.0.0.0:${PORT} [mode=${defaultMode}, budget=$${defaultMonthlyBudgetUsd}]`
    );
  });
}

createServer().catch((err) => {
  console.error('Failed to start Teachlora server:', err);
  process.exit(1);
});
