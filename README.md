# KAP Bot Factory

Telegram bot maker project for Bots.Business (BB), maintained in GitHub.

## Architecture

- **Main Maker Bot:** root `commands/` folder.
- **Customer bot template:** `templates/first-bot/` (separate from the maker bot).
- **First customer template:** Referral Earning + Force Join, with multiple channels, referrals, wallet and admin-reviewed withdrawals.
- **Storage:** Bots.Business built-in `User`, `Bot` properties and Resources library.

## Main Maker flow

1. `/create` — start a new customer bot.
2. Select Referral Earning + Force Join.
3. Preview and apply Green, Blue or Purple theme.
4. Select Free or Premium (Premium requires an active Premium account).
5. `/create_token_info` — ask for a test BotFather token and save it to that Maker Bot user's private BB User Property.

Saved Setup / My Setups has been removed. The wizard no longer saves setup drafts or shows setup management in the user or admin menus.

## Main Maker commands

- `/start` — registration and main menu.
- `/create` — start the creation flow.
- `/create_type_referral` — select the first customer bot template.
- `/create_preview_green`, `/create_preview_blue`, `/create_preview_purple` — preview themes.
- `/create_apply_theme` — apply the selected theme.
- `/create_plan_free`, `/create_plan_premium` — select an eligible plan.
- `/create_token_info` — test-only token input and private User Property storage.
- `/create_cancel` — clear current creation selections.
- `/mybots`, `/account`, `/bonus`, `/refer`, `/premium`, `/help`, `/support` — user features.
- `/admin`, `/admin_stats`, `/admin_settings` — owner administration.
- `/admin_users`, `/admin_user ID`, `/admin_user_search QUERY`, `/admin_ban ID`, `/admin_unban ID` — owner user management.

## Customer template

The customer bot source is in `templates/first-bot/`. Read `templates/first-bot/README.md` for its commands and required properties. Import only that template into a customer bot; do not import the repository root as a customer bot.

## Required Main Maker properties

Set these in Main Maker Bot Properties, not in public GitHub:

- `owner_id` — owner's numeric Telegram ID.
- `bot_username` — Main Maker bot username without @.
- `bb_api_key` — optional private property reserved for the BB API key. It is not yet read or used by the current code.
- Optional `support_username`, `daily_bonus_amount`, `referral_reward`, and `premium_plan_text`.

Never put the API key in a command file, GitHub, a bot reply, or a screenshot.

## Security and activation status

- The current token-input command is **temporary test mode**. It accepts a token-shaped string and saves it to the current Maker Bot user's BB User Property named `kap_customer_bot_token`. It does not echo or forward the token.
- Use only a disposable test bot token that you can revoke. Do not use a real customer or production token. A token sent in Telegram chat is not a secure production secret-entry method.
- The code does **not** yet call Telegram `getMe`, detect duplicate tokens, authenticate to the BB API, create a BB bot, import the customer template, start the customer bot, or roll back a failed deployment.
- The documented BJS HTTP transport does not provide HTTPS certificate validation. Do not use it to transmit the BB API key or BotFather token.
- See [BB API integration readiness](docs/BB_API_INTEGRATION_READINESS.md) for the current boundary and remaining work.
- A selected Free/Premium plan is only a plan selection; it is not proof of payment or an active deployment.
- Main Maker user management is owner-only. Bans are enforced only in commands that contain access checks; they do not block a user from Telegram itself.
- Customer-template withdrawal approval changes internal status only; it does not transfer money.

## Git branches

- `main` is the Main Maker Bot source.
- `customer-referral-template` is a separate customer-template snapshot.
- Keep these branches separate. Do not change the default branch while using the Main Maker Git Sync setup.

## Theme note

Telegram reply-keyboard buttons do not support arbitrary per-button background colours. Themes can change labels, emoji and row layouts, but cannot force Telegram's button background colour.


## Vercel deployment scaffold

- `api/health.js` is a credential-free health endpoint for the Vercel project.
- `GET /api/health` reports that the scaffold is reachable and explicitly returns `deploymentEnabled: false`.
- `vercel.json` configures the serverless function runtime.
- Token intake and automatic BB bot creation are intentionally not enabled yet. Do not add secrets until one-time handoff authentication, durable replay protection, and the official BB API endpoint contract are implemented and tested.
- Setup notes: [vercel-deployer/ENVIRONMENT.md](vercel-deployer/ENVIRONMENT.md).
