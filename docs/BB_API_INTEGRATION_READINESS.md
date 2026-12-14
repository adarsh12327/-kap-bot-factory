# Bots.Business API integration readiness

This document records the verified API contract and the remaining security gate for KAP Bot Factory.

## Official API contract

Official documentation: https://dev.bots.business/

Bots.Business API v2 documents:
- Bot creation through `POST /v2/bots?api_key=...`
- Git import task creation through `POST /v2/bots/{id}/git_import_tasks?api_key=...`
- Bot start/stop through `POST /v2/bots/{id}/status?api_key=...`
- Bot listing through `GET /v2/bots?api_key=...`

The create-bot request includes a BotFather token. Treat both the API key and bot token as secrets. Never print, log, commit, or return them.

## Verified BJS HTTP limitation

Official BJS HTTP reference: https://help.bots.business/bjs-reference/http

The current BJS HTTP implementation:
- Uses callback commands named in `success` and `error`; it does not return the response synchronously.
- Has a fixed five-second network timeout per request.
- Does not validate HTTPS server certificates.
- Warns developers not to transmit sensitive API keys, payment instructions, or private records over this transport.

Therefore, HTTPS alone is not enough to securely send a BotFather token or BB API key from the Maker Bot through BJS HTTP. Do not enable customer token intake or BB API calls carrying credentials through this transport.

## Current implementation status

- The Main Maker's `/create` selection flow remains in Bots.Business.
- The Main Maker database is unchanged.
- The Main Maker GitHub auto-import workflow remains configured for `commands/**`.
- The customer Referral + Force Join template is maintained separately under `templates/first-bot/`.
- The customer template now includes Balance, Refer & Earn, Daily Bonus, Withdraw, Add UPI, My Referrals, My Withdrawals, Force Join, and admin controls.
- The Maker does not accept, save, echo, or forward a customer BotFather token.
- Automatic customer bot creation/import/start is not enabled and must not be reported as LIVE.

## BB-only deployment gate

The required product architecture is BB Main Maker + BB properties/database + GitHub source. No Vercel, Railway, or external database is part of the agreed deployment design.

Before BB-only deployment can be enabled, one of the following must be officially supported and verified:
1. A Bots.Business internal API method that creates/imports/starts another bot without sending secrets through the unverified BJS HTTP transport; or
2. A secure BB-provided credential/transport mechanism that validates the remote server certificate and protects both the BB API key and BotFather token.

Do not invent an internal BJS method or assume that an undocumented method exists. Until the gate is satisfied, keep token intake disabled.

## Customer template setup

The customer template uses the destination customer's own BB bot properties, user properties, and Resources library. This is logical per-bot isolation; it is not a separate physical database server per customer.

Required destination Bot Properties:
- `admin_id`: customer's numeric Telegram user ID
- `bot_username`: bot username without @
- `referral_reward`: optional; default ₹1
- `daily_bonus`: optional; default ₹1
- `min_withdrawal`: optional; default ₹50
- `force_channels`: configured through admin commands

The customer bot must be an administrator in every force-join channel for reliable membership checks. Withdrawal approvals are administrative records; actual UPI payment is manual.

## Testing requirements

Use a disposable customer bot only after a secure supported creation/import method is confirmed. Verify:
- Correct template files imported into the new bot
- Owner/admin is correctly assigned
- Force-join membership checks work
- Referral rewards are credited once only
- Daily bonus cannot be claimed twice on the same UTC date
- Withdrawal reserves balance and rejection restores it
- Customer data does not appear in Main Maker properties
- Bot starts and responds before any LIVE status is shown
