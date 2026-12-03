import { ZodError } from 'zod';
import { env } from '../config/env.js';

export function notFound(_req, res) {
  res.status(404).json({ error: 'Not found' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const fields = {};
    for (const i of err.issues) fields[i.path.join('.') || 'form'] ??= i.message;
    return res.status(400).json({ error: Object.values(fields)[0], fields });
  }
  if (err?.code === 11000) return res.status(409).json({ error: 'That email is already registered' });
  if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large' });
  const status = err.status || 500;
  if (status >= 500) console.error('[error]', err);
  res.status(status).json({ error: status >= 500 && env.isProd ? 'Something went wrong' : err.message });
}
