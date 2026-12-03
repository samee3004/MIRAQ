import { env } from './config/env.js';
import { connectDb } from './config/db.js';
import { createApp } from './app.js';
import { aiConfigured } from './services/ai.js';

await connectDb();
createApp().listen(env.port, () => {
  console.log(`[server] http://localhost:${env.port}`);
  if (!aiConfigured()) console.warn('[ai] AI_API_KEY is not set: chat requests will return a 503 until it is.');
});
