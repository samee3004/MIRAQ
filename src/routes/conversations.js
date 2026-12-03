import { Router } from 'express';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { requireAuth } from '../middleware/auth.js';
import { validId } from '../middleware/objectId.js';
import { chatLimiter } from '../middleware/rateLimit.js';
import { asyncHandler, HttpError } from '../utils/http.js';
import { createConversationSchema, renameSchema, chatSchema } from '../utils/validators.js';
import { env } from '../config/env.js';
import { ASSISTANTS, ASSISTANT_KEYS, BASE_PROMPT } from '../config/assistants.js';
import { aiConfigured, streamCompletion } from '../services/ai.js';

const router = Router();
router.use(requireAuth);

const dto = (c) => ({
  id: c._id.toString(),
  title: c.title,
  assistant: c.assistant,
  createdAt: c.createdAt,
  updatedAt: c.updatedAt,
});
const msgDto = (m) => ({
  id: m._id.toString(),
  role: m.role,
  content: m.content,
  status: m.status,
  createdAt: m.createdAt,
});

async function owned(req) {
  const c = await Conversation.findOne({ _id: req.params.id, user: req.user._id });
  if (!c) throw new HttpError(404, 'Conversation not found');
  return c;
}

router.get('/', asyncHandler(async (req, res) => {
  const list = await Conversation.find({ user: req.user._id }).sort({ updatedAt: -1 }).limit(200);
  res.json({ conversations: list.map(dto) });
}));

router.post('/', asyncHandler(async (req, res) => {
  const { assistant } = createConversationSchema.parse(req.body ?? {});
  const key = ASSISTANT_KEYS.includes(assistant) ? assistant : 'general';
  const c = await Conversation.create({ user: req.user._id, assistant: key });
  res.status(201).json({ conversation: dto(c) });
}));

router.get('/:id', validId, asyncHandler(async (req, res) => {
  const c = await owned(req);
  const messages = await Message.find({ conversation: c._id }).sort({ createdAt: 1 });
  res.json({ conversation: dto(c), messages: messages.map(msgDto) });
}));

router.patch('/:id', validId, asyncHandler(async (req, res) => {
  const { title } = renameSchema.parse(req.body);
  const c = await owned(req);
  c.title = title;
  await c.save();
  res.json({ conversation: dto(c) });
}));

router.delete('/:id', validId, asyncHandler(async (req, res) => {
  const c = await owned(req);
  await Message.deleteMany({ conversation: c._id });
  await c.deleteOne();
  res.status(204).end();
}));

/**
 * POST /api/conversations/:id/messages
 * Streams the assistant reply as Server-Sent Events:
 *   meta  -> { userMessage, conversation }
 *   delta -> { text }
 *   done  -> { message }
 *   error -> { error }
 * Closing the connection (Stop button) aborts the provider call and saves the partial reply.
 */
router.post('/:id/messages', validId, chatLimiter, asyncHandler(async (req, res) => {
  if (!aiConfigured()) {
    throw new HttpError(503, 'AI is not configured on this server. Set AI_API_KEY and AI_MODEL in server/.env.');
  }
  const { content, regenerate } = chatSchema.parse(req.body);
  const convo = await owned(req);

  let userMsg = null;
  if (regenerate) {
    const last = await Message.findOne({ conversation: convo._id }).sort({ createdAt: -1 });
    if (last?.role === 'assistant') await last.deleteOne();
    if (!(await Message.exists({ conversation: convo._id, role: 'user' }))) {
      throw new HttpError(400, 'Nothing to regenerate');
    }
  } else {
    userMsg = await Message.create({
      conversation: convo._id, user: req.user._id, role: 'user', content,
    });
    if (convo.title === 'New conversation') {
      convo.title = content.replace(/\s+/g, ' ').slice(0, 60);
    }
  }

  const recent = await Message.find({ conversation: convo._id })
    .sort({ createdAt: -1 }).limit(env.ai.maxContext).lean();
  const history = recent.reverse().map((m) => ({ role: m.role, content: m.content }));
  while (history.length && history[0].role !== 'user') history.shift(); // providers require user-first

  const system = [
    BASE_PROMPT,
    ASSISTANTS[convo.assistant],
    req.user.preferences?.customInstructions &&
      `The user's custom instructions:\n${req.user.preferences.customInstructions}`,
  ].filter(Boolean).join('\n\n');

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

  const ac = new AbortController();
  let clientGone = false;
  res.on('close', () => {
    if (!res.writableFinished) { clientGone = true; ac.abort(); }
  });

  send('meta', { userMessage: userMsg && msgDto(userMsg), conversation: dto(convo) });

  let text = '';
  let failure = null;
  try {
    for await (const chunk of streamCompletion({ system, messages: history, signal: ac.signal })) {
      text += chunk;
      send('delta', { text: chunk });
    }
  } catch (err) {
    if (!ac.signal.aborted) failure = err.message || 'The AI request failed';
  }

  let saved = null;
  if (text.trim()) {
    saved = await Message.create({
      conversation: convo._id, user: req.user._id, role: 'assistant', content: text,
      status: failure || ac.signal.aborted ? 'stopped' : 'complete',
    });
  }
  await convo.save(); // bumps updatedAt, persists a generated title

  if (!clientGone) {
    if (failure) send('error', { error: failure, message: saved && msgDto(saved) });
    else send('done', { message: saved && msgDto(saved), conversation: dto(convo) });
    res.end();
  }
}));

export default router;
