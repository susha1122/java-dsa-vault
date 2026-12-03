import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { env, isVercel } from './config/env.js';
import { prisma } from './lib/prisma.js';
import authRouter from './routes/auth.js';
import workspaceRouter from './routes/workspace.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

const allowedOrigins = new Set<string>(
  [
    env.CLIENT_URL || (!isVercel ? 'http://localhost:5173' : ''),
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
    process.env.VERCEL_BRANCH_URL
      ? `https://${process.env.VERCEL_BRANCH_URL}`
      : '',
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '',
  ].filter(Boolean)
);

app.use(
  cors((req, callback) => {
    const origin = req.header('Origin');
    if (!origin) {
      callback(null, { origin: false });
      return;
    }

    const host = req.header('x-forwarded-host') || req.header('host');
    const proto = req.header('x-forwarded-proto') || 'https';
    const isSameHost = Boolean(host && origin === `${proto}://${host}`);

    if (isSameHost || allowedOrigins.has(origin)) {
      callback(null, { origin: true, credentials: true });
      return;
    }

    callback(new Error('Not allowed by CORS'));
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('[health check error]', error);
    const errObj = error as { name?: string; code?: string } | null;
    res.status(500).json({
      status: 'error',
      reason: errObj?.code || errObj?.name || 'database_error',
    });
  }
});

app.use('/api/auth', authRouter);
app.use('/api/workspace', workspaceRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[server error]', err);
  res.status(500).json({ error: 'Internal server error.' });
});

if (!isVercel) {
  app.listen(env.PORT, () => {
    console.log(`Auth server listening on http://localhost:${env.PORT}`);
  });
}

export default app;
