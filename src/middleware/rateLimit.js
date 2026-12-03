import rateLimit from 'express-rate-limit';

const make = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message },
  });

export const apiLimiter = make(15 * 60 * 1000, 600, 'Too many requests. Try again shortly.');
export const authLimiter = make(15 * 60 * 1000, 20, 'Too many attempts. Try again in 15 minutes.');
export const chatLimiter = make(60 * 1000, 20, 'You are sending messages too quickly. Wait a moment.');
