import { env } from '../config/env.js';
import { parseSSE } from '../utils/sse.js';

export class ProviderError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function friendly(status) {
  if (status === 401 || status === 403) return 'The AI provider rejected the API key. Check AI_API_KEY on the server.';
  if (status === 404) return 'The AI provider could not find the configured model or endpoint.';
  if (status === 429) return 'The AI provider is rate limiting requests. Try again in a moment.';
  if (status >= 500) return 'The AI provider is having trouble. Try again shortly.';
  return `The AI provider returned an error (${status}).`;
}

async function open(url, init, signal) {
  const res = await fetch(url, { ...init, signal });
  if (!res.ok) {
    // Log provider detail server-side only; never forward raw bodies to the browser.
    const detail = await res.text().catch(() => '');
    console.error(`[ai] ${res.status} ${detail.slice(0, 300)}`);
    throw new ProviderError(res.status, friendly(res.status));
  }
  return res;
}

async function* anthropic({ system, messages, signal }) {
  const res = await open(
    `${env.ai.baseUrl.replace(/\/$/, '')}/v1/messages`,
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': env.ai.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: env.ai.model,
        max_tokens: env.ai.maxTokens,
        system,
        messages,
        stream: true,
      }),
    },
    signal
  );
  for await (const { event, data } of parseSSE(res.body)) {
    if (event === 'error') throw new ProviderError(502, 'The AI provider reported an error mid-stream.');
    if (event !== 'content_block_delta') continue;
    const json = JSON.parse(data);
    if (json.delta?.type === 'text_delta' && json.delta.text) yield json.delta.text;
  }
}

async function* openaiCompatible({ system, messages, signal }) {
  const res = await open(
    `${env.ai.baseUrl.replace(/\/$/, '')}/chat/completions`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${env.ai.apiKey}` },
      body: JSON.stringify({
        model: env.ai.model,
        max_tokens: env.ai.maxTokens,
        stream: true,
        messages: [{ role: 'system', content: system }, ...messages],
      }),
    },
    signal
  );
  for await (const { data } of parseSSE(res.body)) {
    if (data === '[DONE]') return;
    const text = JSON.parse(data).choices?.[0]?.delta?.content;
    if (text) yield text;
  }
}

const providers = { anthropic, openai: openaiCompatible };

export function aiConfigured() {
  return Boolean(env.ai.apiKey && env.ai.model && providers[env.ai.provider]);
}

/** Async generator yielding text chunks from the configured provider. */
export function streamCompletion(args) {
  const impl = providers[env.ai.provider];
  if (!impl) throw new ProviderError(500, `Unknown AI_PROVIDER "${env.ai.provider}"`);
  return impl(args);
}
