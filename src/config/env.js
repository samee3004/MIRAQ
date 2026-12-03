import 'dotenv/config';

function required(key) {
  const v = process.env[key];
  if (!v) throw new Error(`Missing required environment variable: ${key}`);
  return v;
}

const nodeEnv = process.env.NODE_ENV || 'development';
const provider = (process.env.AI_PROVIDER || 'anthropic').toLowerCase();

export const env = {
  nodeEnv,
  isProd: nodeEnv === 'production',
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  trustProxy: process.env.TRUST_PROXY === '1',
  mongoUri: required('MONGODB_URI'),
  jwtSecret: required('JWT_SECRET'),
  jwtExpires: process.env.JWT_EXPIRES_IN || '7d',
  ai: {
    provider,
    apiKey: process.env.AI_API_KEY || '',
    model: process.env.AI_MODEL || (provider === 'anthropic' ? 'claude-sonnet-5-5' : ''),
    baseUrl:
      process.env.AI_BASE_URL ||
      (provider === 'anthropic' ? 'https://api.anthropic.com' : 'https://api.openai.com/v1'),
    maxTokens: Number(process.env.AI_MAX_TOKENS || 2048),
    maxContext: Number(process.env.AI_MAX_CONTEXT_MESSAGES || 30),
  },
};

if (env.jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters long.');
}
