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
5. Continue to `/create_token_info` for the connection status and security requirements.

Saved Setup / My Setups has been removed. The wizard no longer saves setup drafts or shows setup management in the user or admin menus.

## Main Maker commands

- `/start` — registration and main menu.
- `/create` — start the creation flow.
- `/create_type_referral` — select the first customer bot template.
- `/create_preview_green`, `/create_preview_blue`, `/create_preview_purple` — preview themes.
- `/create_apply_theme` — apply the selected theme.
- `/create_plan_free`, `/create_plan_premium` — select an eligible plan.
- `/create_token_info` — show secure token connection status.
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
- Optional `support_username`, `daily_bonus_amount`, `referral_reward`, and `premium_plan_text`.

## Security and activation status

- Never commit BotFather tokens, BB API keys, passwords or private credentials.
- Do not ask users to paste BotFather tokens into ordinary chat.
- **Token intake, Telegram `getMe` validation, duplicate-token checks, BB bot creation/import, activation and rollback are not implemented.** The current token info command deliberately does not accept or store a token.
- The Bots.Business BJS HTTP guide documents that its HTTP transport does not validate HTTPS server certificates. Therefore, it must not be used to transmit customer bot tokens or BB API keys. A secure integration needs a certificate-validating backend and a properly protected BB account credential.
- See [BB API integration readiness](docs/BB_API_INTEGRATION_READINESS.md) for the confirmed API flow, security boundary and remaining implementation requirements.\n- A selected Free/Premium plan is only a plan selection; it is not proof of payment or an active deployment.
- Main Maker user management is owner-only. Bans are enforced only in commands that contain access checks; they do not block a user from Telegram itself.
- Customer-template withdrawal approval changes internal status only; it does not transfer money.

## Git branches

- `main` is the Main Maker Bot source.
- `customer-referral-template` is a separate customer-template snapshot.
- Keep these branches separate. Do not change the default branch while using the Main Maker Git Sync setup.

## Theme note

Telegram reply-keyboard buttons do not support arbitrary per-button background colours. Themes can change labels, emoji and row layouts, but cannot force Telegram's button background colour.
