# Vercel environment setup

This project is currently a scaffold. The health endpoint is safe to deploy, but token intake and customer-bot deployment are deliberately disabled.

## Do not add secrets yet

Do not create or paste BotFather tokens, the Bots.Business API key, or handoff secrets until the authentication, durable one-time challenge store, and documented BB API request/response contract have been implemented and tested.

## Current endpoint

- `GET /api/health`: returns service status only.
- It never accepts, stores, logs, or returns credentials.

## Required work before activation

1. Add a durable store with atomic one-time nonce consumption and per-user deployment records.
2. Implement Telegram Login Widget HMAC verification and validate a short-lived signed handoff from the Maker Bot.
3. Bind the handoff to Telegram user ID, selected template, theme, plan, expiry, and nonce.
4. Implement server-side Telegram `getMe` validation without logging the submitted token.
5. Verify the current Bots.Business API v2 authentication, create-bot, Git-import, start, and rollback endpoint schemas against official documentation.
6. Import only the `customer-referral-template` branch; never import the Maker Bot root into a customer bot.
7. Test with a disposable bot, confirm owner/admin identity, and verify separate customer data isolation.
8. Enable deployment only after all checks pass. Return LIVE only after BB confirms start and a follow-up bot status check succeeds.

## Vercel

Connect this repository to the existing Vercel project. The project root is the repository root. No environment variables are required for the health endpoint.
