import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFound } from './middleware/error.js';
import authRoutes from './routes/auth.js';
import conversationRoutes from './routes/conversations.js';
import { aiConfigured } from './services/ai.js';

export function createApp() {
  const app = express();
  if (env.trustProxy) app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: env.clientUrl, credentials: false }));
  app.use(express.json({ limit: '50kb' }));

  app.get('/api/health', (_req, res) =>
    res.json({ ok: true, ai: { configured: aiConfigured(), provider: env.ai.provider, model: env.ai.model } })
  );
  app.use('/api', apiLimiter);
  app.use('/api/auth', authRoutes);
  app.use('/api/conversations', conversationRoutes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
