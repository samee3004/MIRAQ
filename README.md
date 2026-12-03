# MIRAQ — Think Beyond. Discover More.

A full-stack AI conversation platform: React + Vite + Tailwind client, Express + MongoDB API, JWT auth, and a provider-agnostic streaming AI layer (Anthropic or any OpenAI-compatible API).

## Design direction (chosen from three concepts)

| Concept | Idea | Verdict |
|---|---|---|
| **Orbit Ledger** (built) | Editorial serif display type, asymmetric columns, hairline dividers instead of cards, orbit rings as the single recurring motif. Assistant replies are unboxed prose beside the logo mark; your messages are tinted blocks. | Most distinctive and the most readable for long answers. |
| Night Observatory | Full-bleed dark canvas, constellation-style conversation map. | Striking, but weak in light mode and for dense text. |
| Ivory Studio | Light, paper-like workspace with marginal annotations. | Calm, but too close to existing writing tools. |

Tokens live in `client/src/index.css` (colors) and `client/tailwind.config.js` (type, motion). Fonts: Newsreader (display), Instrument Sans (UI), JetBrains Mono (code).

## Project layout

```
server/src
  config/       env, db, assistant system prompts
  models/       User, Conversation, Message
  middleware/   auth (JWT), rate limits, errors, id validation
  routes/       auth.js, conversations.js (incl. SSE chat endpoint)
  services/     ai.js (provider adapters), mailer.js
  utils/        zod validators, SSE parser
client/src
  components/   MiraqLogo, Sidebar, ConversationList, ChatWorkspace, MessageBubble,
                MessageComposer, StreamingIndicator, WelcomeScreen, ExploreCard,
                SettingsPanel, ThemeToggle, UserProfile, Markdown, OrbitScene, AppShell
  pages/        Landing, AuthPages (login/signup/forgot/reset), Explore, Settings
  context/      Theme, Auth, Conversations
  lib/          api (axios), stream (SSE over fetch), assistants, validate
```

## Setup

Requirements: Node 20+, a MongoDB instance (local or Atlas), and an API key from your AI provider.

```bash
npm run install:all
cp server/.env.example server/.env      # fill in MONGODB_URI, JWT_SECRET, AI_API_KEY
cp client/.env.example client/.env      # optional in development
npm run dev:server                      # http://localhost:5000
npm run dev:client                      # http://localhost:5173
```

Generate a JWT secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

Without `AI_API_KEY` the app runs, but sending a message returns a clear 503 explaining the key is missing. MIRAQ never fabricates replies.

### Switching AI providers

Anthropic (default): `AI_PROVIDER=anthropic`, `AI_MODEL=claude-sonnet-5-5`.
OpenAI-compatible: `AI_PROVIDER=openai`, `AI_BASE_URL=https://api.openai.com/v1`, `AI_MODEL=<model id>`. Works with Groq, OpenRouter, Together, local Ollama (`http://localhost:11434/v1`), etc.
Add another provider by adding an async generator to `server/src/services/ai.js` that yields text chunks.

## API reference

All routes are under `/api`. Authenticated routes need `Authorization: Bearer <token>`. Errors look like `{ "error": "message" }`.

| Method | Path | Body | Notes |
|---|---|---|---|
| GET | `/health` | | Reports whether AI is configured |
| POST | `/auth/signup` | `name, email, password` | Returns `{ token, user }` |
| POST | `/auth/login` | `email, password` | Returns `{ token, user }` |
| POST | `/auth/forgot` | `email` | Always 200; token valid 30 min |
| POST | `/auth/reset` | `token, password` | Invalidates all older sessions |
| GET | `/auth/me` | | |
| PATCH | `/auth/me` | `name?, preferences?` | theme, sendOnEnter, showTimestamps, customInstructions |
| POST | `/auth/change-password` | `currentPassword, newPassword` | Signs out other devices |
| DELETE | `/auth/me` | `password` | Deletes account, conversations, messages |
| GET | `/conversations` | | Newest first |
| POST | `/conversations` | `assistant?` | general, writing, coding, learning, research, creative |
| GET | `/conversations/:id` | | Conversation plus messages |
| PATCH | `/conversations/:id` | `title` | Rename |
| DELETE | `/conversations/:id` | | Removes its messages too |
| POST | `/conversations/:id/messages` | `content` or `regenerate: true` | Server-sent events: `meta`, `delta`, `done`, `error` |

Stopping generation aborts the HTTP request; the server cancels the provider call and saves the partial reply (`status: "stopped"`).

## Security notes

- Passwords hashed with bcrypt (cost 12, via `bcryptjs`); JWTs carry a `tokenVersion` so password changes revoke sessions.
- Helmet, CORS pinned to `CLIENT_URL`, 50 KB body limit, zod validation on every input, per-route rate limits (auth 20/15 min, chat 20/min).
- Every conversation query is filtered by the authenticated user id.
- Provider errors are logged server-side and replaced with friendly messages; keys never reach the client.
- Markdown is rendered without raw HTML.
- The JWT is kept in `localStorage`, which is simple but exposed to XSS. For higher assurance switch to an httpOnly cookie plus CSRF protection.
- Password reset emails are **not sent** until you implement `server/src/services/mailer.js` (the link prints to the server console in development).

## Production build and deployment

```bash
npm run build                 # outputs client/dist
```

Typical split deployment:

1. **MongoDB Atlas**: create a cluster, add a database user, allow your server's IP, copy the connection string.
2. **API (Render / Railway / Fly / a VPS)**: root `server/`, start `npm start`. Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `AI_*`, `CLIENT_URL=https://your-frontend`, `TRUST_PROXY=1`.
3. **Client (Netlify / Vercel / Cloudflare Pages)**: root `client/`, build `npm run build`, publish `dist`. Set `VITE_API_URL=https://your-api/api`. Add an SPA fallback rewrite of `/*` to `/index.html`.
4. If you proxy through Nginx, disable response buffering for `/api/conversations/*/messages` (the server already sends `X-Accel-Buffering: no`).

Same-origin alternative: serve `client/dist` from Nginx and proxy `/api` to Node; leave `VITE_API_URL` empty.

## Test checklist

Automated: `npm test` (parser and validator unit tests, Node's built-in runner).

Manual flows to verify after setup: sign up, log out, log in; wrong password message; forgot password (copy the link from the server console) and reset; new chat and streamed reply; stop mid-stream; regenerate; copy reply and copy a code block; rename and delete a conversation; reload and confirm history persists; switch theme; mobile drawer at narrow width; send with no `AI_API_KEY` and confirm the error banner.
