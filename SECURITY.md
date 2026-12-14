# Security Policy & API Key Hardening

## Secret Management Architecture

Because this repository is public on GitHub, **no credentials, API keys, or local database files are ever stored in Git**:

1. **Cloudflare Encrypted Secrets Only**: `GEMINI_API_KEY`, `CHATDOG_ADMIN_PASSWORD`, and `TURNSTILE_SECRET` live strictly as encrypted Cloudflare Workers Secrets (`secret_text`), never inside `wrangler.jsonc`, `public/`, `src/`, or `dist/`.
2. **Header-Only Upstream Transport**: Calls to Google's Generative Language API send the key exclusively via the `x-goog-api-key` HTTP request header (never in URL query strings).
3. **Zero-Leak Log & Error Redaction**: All upstream error responses and Worker error logs pass through `redactSecrets()`, scrubbing `AIza...`, `Bearer ...`, `key=...`, `x-goog-api-key`, and literal secret values before writing to Cloudflare Observability Logs or returning errors.
4. **Least-Privilege Secret Isolation**: `GEMINI_API_KEY` is restricted exclusively to `src/chat.js` and is never reused for authentication or HMAC token signing.
5. **Multi-Layer Anti-Sybil & Anti-Drain AI Shields**:
   - Strict same-origin (`Origin` + `Sec-Fetch-Site`) enforcement + mandatory authenticated session cookie on `/api/chat` and `/api/transcribe`.
   - Per-user rate limits (minute & hourly) **plus** per-IP anti-Sybil rate limits (minute & hourly) so creating multiple accounts from one IP cannot multiply quota.
   - Per-user & per-IP concurrency caps preventing parallel stream-flooding.
   - Global isolate RPM circuit breaker (`CHATDOG_AI_MAX_RPM`, default `60/min`).
   - Optional emergency public signup freeze via `CHATDOG_SIGNUP_CLOSED="true"`.
6. **Cloudflare Turnstile Pre-Login Anti-Bot Verification**:
   - Explicit Managed Turnstile widgets guard all three pre-login public auth surfaces (`POST /api/auth/login` → `login`, `POST /api/auth/register` → `signup`, `POST /api/auth/reset-requests` → `reset_request`).
   - Server-side `siteverify` fails closed and strictly checks `success === true`, exact `action`, and production `TURNSTILE_HOSTNAMES` allowlist (`chatdog.bigvincent.workers.dev`, never `localhost`/`127.0.0.1`).
   - Single-use tokens are automatically reset after every submission attempt.
7. **Automated Leak Prevention**:
   - GitHub Secret Scanning + Push Protection enabled on the repository.
   - Local pre-commit hook (`.githooks/pre-commit`) and build-time scanner (`scripts/build.mjs`) block any `AIza...` key, `TURNSTILE_SECRET` literal, private key, or `.dev.vars` file before commit or build.

## Recommended Google Cloud Console Key Restrictions

In Google Cloud Console (`APIs & Services → Credentials → <your Gemini API key>`):
- **API restrictions**: Restrict key to **Generative Language API** only.
- **Billing protection**: Keep the Google Cloud project without a linked billing account so Free-Tier usage has a hard `$0` ceiling.
- **Application restrictions**: Leave set to *None* because Cloudflare Workers egress from dynamic global IPs (browser HTTP referrer restrictions will block server-side Worker requests).

## Key Rotation Runbook (If Exposure Is Ever Suspected)

1. Immediately revoke/delete the old key in **Google AI Studio / Google Cloud Console** and generate a new key restricted to **Generative Language API**.
2. Update the encrypted Worker secret:
   ```bash
   npx wrangler secret put GEMINI_API_KEY
   ```
3. Never commit `.dev.vars`; update only your local ignored `.dev.vars` if using real AI locally.
