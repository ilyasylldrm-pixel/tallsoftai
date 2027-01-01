import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createPaycellRouter } from './server/paycellService.ts';
import { createVatanSmsRouter } from './server/vatansmsService.ts';
import { createKolayGelsinRouter } from './server/kolaygelsinService.ts';
import {
  createAdminAuthRouter,
  createAdminApiKeysRouter,
  createPublicApiV1Router,
} from './server/apiKeyService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const distDir = path.resolve(__dirname, 'dist');
const distIndexHtml = path.join(distDir, 'index.html');
const hasBuiltDist = fs.existsSync(distIndexHtml);
const isDevMode =
  process.env.NODE_ENV === 'development' ||
  (process.env.NODE_ENV !== 'production' && !hasBuiltDist);

async function startServer(): Promise<void> {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Baseline Node.js HTTP hardening headers (iframe-safe for preview & embeds)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=()');
    next();
  });

  // Node.js health check endpoint for load balancers & hosting panels
  app.get('/healthz', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'tallsoft-web',
      runtime: `node ${process.version}`,
      mode: isDevMode ? 'development' : 'production',
      uptimeSeconds: Math.round(process.uptime()),
    });
  });

  // Full-stack API routers
  app.use('/api/payments/paycell', createPaycellRouter());
  app.use('/api/sms/vatansms', createVatanSmsRouter());
  app.use('/api/shipping/kolaygelsin', createKolayGelsinRouter());
  app.use('/api/admin/auth', createAdminAuthRouter());
  app.use('/api/admin/api-keys', createAdminApiKeysRouter());
  app.use('/api/v1', createPublicApiV1Router());

  // Prevent unknown /api/* requests from falling through to SPA HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ ok: false, error: 'İstenen API uç noktası bulunamadı.' });
  });

  if (isDevMode) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    if (fs.existsSync(distDir)) {
      app.use(
        '/assets',
        express.static(path.join(distDir, 'assets'), {
          maxAge: '1y',
          immutable: true,
        }),
      );
      app.use(
        express.static(distDir, {
          index: false,
          maxAge: '1h',
        }),
      );
      app.get('*', (_req: Request, res: Response) => {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(distIndexHtml);
      });
    } else {
      app.get('*', (_req: Request, res: Response) => {
        res
          .status(503)
          .type('text/plain; charset=utf-8')
          .send('Üretim derlemesi bulunamadı. Lütfen önce "npm run build" çalıştırın.');
      });
    }
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(
      `TALLSOFT Node.js server listening on http://${HOST}:${PORT} (${isDevMode ? 'development' : 'production'})`,
    );
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}, shutting down TALLSOFT Node.js server...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 8_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

void startServer();
