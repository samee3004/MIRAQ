import { API_BASE, tokenStore } from './api.js';

/**
 * POST a chat message and consume the SSE reply.
 * Callbacks: onMeta({userMessage, conversation}), onDelta(text), onDone({message, conversation}), onError(msg, {message})
 * Abort with the AbortSignal to stop generation (server saves the partial reply).
 */
export async function streamMessage({ conversationId, content, regenerate, signal, onMeta, onDelta, onDone, onError }) {
  let res;
  try {
    res = await fetch(`${API_BASE}/conversations/${conversationId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenStore.get()}` },
      body: JSON.stringify({ content, regenerate: !!regenerate }),
      signal,
    });
  } catch (e) {
    if (e.name === 'AbortError') return;
    return onError?.('Cannot reach the server. Check your connection.');
  }

  if (res.status === 401) {
    tokenStore.clear();
    window.dispatchEvent(new Event('miraq:unauthorized'));
    return;
  }
  if (!res.ok || !res.body) {
    const body = await res.json().catch(() => ({}));
    return onError?.(body.error || `Request failed (${res.status})`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      let m;
      while ((m = buf.match(/\r?\n\r?\n/))) {
        const raw = buf.slice(0, m.index);
        buf = buf.slice(m.index + m[0].length);
        let event = 'message';
        let data = '';
        for (const line of raw.split(/\r?\n/)) {
          if (line.startsWith('event:')) event = line.slice(6).trim();
          else if (line.startsWith('data:')) data += line.slice(5).trimStart();
        }
        if (!data) continue;
        const json = JSON.parse(data);
        if (event === 'meta') onMeta?.(json);
        else if (event === 'delta') onDelta?.(json.text);
        else if (event === 'done') onDone?.(json);
        else if (event === 'error') onError?.(json.error, json);
      }
    }
  } catch (e) {
    if (e.name !== 'AbortError') onError?.('The connection was interrupted.');
  }
}
