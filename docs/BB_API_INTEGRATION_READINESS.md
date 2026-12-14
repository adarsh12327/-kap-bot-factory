# Bots.Business API integration readiness

This document records what is verified and what remains blocked for KAP Bot Factory.

## Official API contract verified

Official documentation: https://dev.bots.business/

The API is a server-side REST API under https://api.bots.business/v2. The following endpoint shapes are documented:

| Purpose | Endpoint | Verified detail |
|---|---|---|
| Account sign-in | POST /auth/sign_in | JSON body uses account email and password; credentials must stay server-side. |
| Create bot | POST /bots?api_key=... | JSON body includes name, token, and optional git_remote / csv_url. |
| Import from Git | POST /bots/{id}/git_import_tasks?api_key=... | Starts a Git import task; documented example returns { "result": "ok" }. |
| Start/stop bot | POST /bots/{id}/status?api_key=... | JSON body uses { "status": "start_launch" } to start. |
| Get bot list | GET /bots?api_key=... | Available to verify the account's bot list. |

Relevant official pages:
- https://dev.bots.business/sign-in-23599798e0
- https://dev.bots.business/create-bot-23599814e0
- https://dev.bots.business/git-import-23599824e0
- https://dev.bots.business/start-or-stop-bot-23599819e0

## Important contract gaps

The public Git-import page documents the task-creation endpoint but does not clearly expose a branch/ref parameter or a task-status endpoint in the rendered request example. The bot creation schema has a git_remote field, but the exact accepted branch syntax is not established here.

Therefore, do not assume that a URL ending in /tree/customer-referral-template is a valid Git remote, and do not import the repository's main root into a customer bot. Prove the branch behavior with a disposable bot before enabling deployment.

The create-bot response example includes the bot token field. Never log, print, or return the raw create-bot response from the backend.

## Current live implementation status

- Main Maker /create_token_info is deliberately disabled. It does not accept or save tokens.
- Vercel GET /api/health is health-check-only.
- No Telegram getMe verification, BB account authentication, customer bot creation, Git import, start, post-start verification, or rollback is enabled.
- No durable one-time handoff/replay store is connected.
- `BB_API_KEY` is configured in Vercel Production; its value is never read back or printed by the health endpoint.

## Required secure architecture

The product requirement is to collect the BotFather token in the KAP Bot Factory Telegram private chat, not on a website. Keep token intake disabled until this chat-to-backend handoff can be secured.

1. The Maker Bot completes template/theme/plan selection and creates a short-lived one-time handoff reference. It must not store a raw BotFather token in a BB User Property.
2. The user submits the token as a private-chat message to the Maker Bot. The message must be deleted promptly after processing where Telegram/BB permissions allow, and the bot must not echo, log, or persist the token.
3. The current Bots.Business BJS HTTP transport has not been verified to validate HTTPS certificates. Do not send the token or BB API key through that transport until certificate validation or an equally strong authenticated transport is proven. A Telegram private chat is not a secure secret vault; bot-platform operators, logs, and backups may expose chat content.
5. Vercel verifies the one-time handoff, Telegram user binding, expiry, selected template/theme/plan, and replay status using durable storage.
6. Vercel calls Telegram getMe to verify the token and obtains the bot username/ID. Never log the token or Telegram response fields that contain it.
7. Vercel authenticates to BB using server-side credentials and creates the customer bot.
8. Vercel imports only the verified customer template source, waits for import completion/observable success, starts the bot, and checks its status.
9. If any stage fails, Vercel stops/deletes only the newly created disposable bot where the API contract permits; it records a redacted failure state.
10. The Maker Bot reports LIVE only after a successful post-start status check.

## Data isolation

The customer template uses BB bot properties, user properties, and wallet resources scoped to the customer bot instance. This is logical per-bot isolation, not a separate physical database server per customer. The owner /setup command initializes the first admin and default settings.

BB Git import may replace existing commands and libraries in the destination bot. First import must target a new disposable test bot only.

## Transport and secret rules

- Do not send BB API credentials or BotFather tokens through a BJS HTTP transport that does not validate HTTPS certificates.
- Use Vercel server-side HTTPS requests for external API calls.
- Store BB credentials only as encrypted Vercel environment variables or a supported secret manager value. Never commit them to GitHub, print them, or paste them into chat.
- Do not ask the user to paste a BotFather token or BB password/API key into this conversation.
- Use a disposable test bot token for the first end-to-end test; revoke it afterward.

## Activation gate

Automatic deployment remains disabled until durable replay protection is connected, BB Git branch selection is proven, and a disposable end-to-end test confirms: Telegram token validity, BB bot creation, correct template import, correct owner/admin, customer data isolation, successful start, and safe failure cleanup.
