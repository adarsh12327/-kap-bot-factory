# KAP Bot Factory

Telegram bot maker project for Bots.Business (BB), maintained in one GitHub repository.

## Architecture

- **Main Maker Bot:** repository root `commands/` on `main`.
- **Customer bot template:** `templates/first-bot/`; a standalone snapshot is also maintained on `customer-referral-template`.
- **First customer template:** Referral Earning + Force Join, with multiple channels, referrals, wallet and admin-reviewed withdrawals.
- **Customer data:** BB-managed bot/user properties and wallet resources are logically scoped to each customer bot instance. This is not a promise of a separate physical database server per customer.

## Main Maker flow

1. `/create` — start a new customer bot.
2. Select Referral Earning + Force Join.
3. Preview and apply Green, Blue or Purple theme.
4. Select Free or Premium. Premium must be checked against an actual entitlement/payment record before deployment.
5. The selected token-entry UX is the Maker Bot's private chat only. Token intake remains disabled until a short-lived authenticated relay, secret redaction, and disposable end-to-end test are implemented. Never send a real customer token during testing.

Saved Setup / My Setups is not part of the current wizard.

## Main Maker commands

- `/start` — registration and main menu.
- `/create` — start the creation flow.
- `/create_type_referral` — select the first customer bot template.
- `/create_preview_green`, `/create_preview_blue`, `/create_preview_purple` — preview themes.
- `/create_apply_theme` — apply the selected theme.
- `/create_plan_free`, `/create_plan_premium` — select a plan.
- `/create_token_info` — shows private-chat token-flow status; it does not accept or store tokens yet.
- `/create_cancel` — clear current creation selections.
- `/mybots`, `/account`, `/bonus`, `/refer`, `/premium`, `/help`, `/support` — user features.
- `/admin`, `/admin_stats`, `/admin_settings` — owner administration.
- `/admin_users`, `/admin_user ID`, `/admin_user_search QUERY`, `/admin_ban ID`, `/admin_unban ID` — owner user management.

## Customer template

The customer bot source is in `templates/first-bot/`. Read `templates/first-bot/README.md` for its commands and required properties. Import only this template into a new disposable customer bot. Do not import the repository root as a customer bot.

## Required Main Maker properties

Set these in Main Maker Bot Properties, not in public GitHub:

- `owner_id` — owner's numeric Telegram ID.
- `bot_username` — Main Maker bot username without @.
- Optional `support_username`, `daily_bonus_amount`, `referral_reward`, and `premium_plan_text`.

Do not store BotFather tokens or BB API credentials in public source, command text, bot replies, or screenshots.

## Security and activation status

- `/create_token_info` is deliberately disabled. It does not accept or save a BotFather token.
- The requested user experience is private-chat token entry. Private chat is not a secure secret vault: Telegram, platform operators, bot code, logs, or backups may expose message content. The implementation must minimize exposure and never echo or persist raw tokens.
- The current Vercel service is a health-check scaffold. It does not yet authenticate a deployment request, verify Telegram `getMe`, create a BB bot, import the template, start the bot, or perform failure rollback.
- The official BB API v2 documents sign-in, bot creation, Git import tasks, and start/stop endpoints. The exact Git branch-selection behavior and task completion verification still need to be proven in a disposable test account/bot before enabling automation.
- BB's documented BJS HTTP transport is not suitable for sending long-lived secrets where certificate validation is unavailable. The server-side Vercel HTTPS backend is the intended API integration point.
- A selected Free/Premium plan is only a selection; it is not proof of payment or an active deployment.
- Main Maker user management is owner-only. Bans are enforced only in commands that contain access checks; they do not block a user from Telegram itself.
- Customer-template withdrawal approval changes internal status only; it does not transfer money.

## Git branches

- `main` is the Main Maker Bot source and the Vercel production branch.
- `customer-referral-template` is a standalone snapshot of the first customer template.
- BB Git import must be tested to confirm whether it can select the customer branch. Never import the Maker Bot root into a customer bot. If BB only imports the repository default branch, a safe single-repository import method must be established before automation is enabled.

## Theme note

Telegram reply-keyboard buttons do not support arbitrary per-button background colours. Themes can change labels, emoji and row layouts, but cannot force Telegram's button background colour.

## Vercel deployment scaffold

- `GET /api/health` is credential-free and reports scaffold status only.
- The Vercel project is connected to this repository and deploys pushes to `main`.
- No deployment secrets are required for the health endpoint.
- Do not enable customer token intake until a durable one-time handoff store, server-side credential handling, verified BB API contract, and disposable end-to-end test are complete.
- Setup notes: [vercel-deployer/ENVIRONMENT.md](vercel-deployer/ENVIRONMENT.md).
- API readiness notes: [docs/BB_API_INTEGRATION_READINESS.md](docs/BB_API_INTEGRATION_READINESS.md).
