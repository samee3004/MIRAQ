import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSSE } from '../src/utils/sse.js';
import { chatSchema, signupSchema } from '../src/utils/validators.js';

const stream = (chunks) =>
  new ReadableStream({
    start(c) { chunks.forEach((x) => c.enqueue(new TextEncoder().encode(x))); c.close(); },
  });

test('parseSSE handles events split across chunks', async () => {
  const out = [];
  for await (const e of parseSSE(stream(['event: a\ndata: {"x"', ':1}\n\ndata: hi\n\n']))) out.push(e);
  assert.deepEqual(out, [{ event: 'a', data: '{"x":1}' }, { event: 'message', data: 'hi' }]);
});

test('chatSchema requires content unless regenerating', () => {
  assert.throws(() => chatSchema.parse({}));
  assert.doesNotThrow(() => chatSchema.parse({ regenerate: true }));
  assert.equal(chatSchema.parse({ content: '  hello ' }).content, 'hello');
});

test('signupSchema enforces password strength', () => {
  assert.throws(() => signupSchema.parse({ name: 'A', email: 'a@b.co', password: 'short1' }));
  assert.throws(() => signupSchema.parse({ name: 'A', email: 'a@b.co', password: 'onlyletters' }));
  assert.doesNotThrow(() => signupSchema.parse({ name: 'A', email: 'a@b.co', password: 'longenough1' }));
});
