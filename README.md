# KAP Bot Factory

Telegram bot maker project for Bots.Business (BB), maintained in GitHub.

## Architecture

- **Main Maker Bot:** root `commands/` folder.
- **Customer bot template:** `templates/first-bot/` (separate from the maker bot).
- **Storage:** BB built-in `User` and `Bot` properties.
- **Initial release:** one customer-bot type only. More makers can be added later.

## Main Maker commands

- `/start` — registration, referral payload capture, main menu.
- `/create` — safe creation status; token collection remains disabled.
- `/mybots` — shows a user's saved bot records when deployment integration is added.
- `/account` — plan, bot count, referral count and points.
- `/bonus` — configurable daily points claim.
- `/refer` — personal referral link and referral count.
- `/premium` — displays configured plan information.
- `/help`, `/support` — help and configured support contact.
- `/admin`, `/admin_stats`, `/admin_settings` — owner-only settings and statistics.

## Required BB properties

Set these in the Main Maker Bot's Bot Properties before testing:

- `owner_id` — owner's Telegram numeric ID. Without it, admin commands remain locked.
- `bot_username` — main maker bot username without the @ sign (needed for referral links).
- Optional `support_username` — support Telegram username without @.
- Optional `daily_bonus_amount` — daily bonus points; default is 0 (disabled).
- Optional `referral_reward` — displayed referral reward setting. Automatic crediting is not enabled.
- Optional `premium_plan_text` — premium plan description.

Admin configuration commands are also available after `owner_id` is set:
- `/admin_settings bonus 5`
- `/admin_settings referral 2`
- `/admin_settings username KAPBotName`
- `/admin_settings support KAPSupport`
- `/admin_settings premium Your plan details`
- `/admin_settings creation off`

## Important implementation status

The Main Maker's registration, menu, configurable daily bonus, referral attribution/count, account view, and owner-only settings commands are implemented using BB properties.

**Automatic customer-bot creation is not implemented yet.** Bots.Business API v2 documents bot creation with a BotFather token and a separate Git-import task endpoint. However, the runtime's secure outbound API-call method and secret handling must be verified before wiring those endpoints together. The creation command therefore does not request or store tokens.

The first customer-bot type has not been finalized. Its command files must be placed in a customer-template repository or imported through a verified BB workflow; the root maker commands must never be installed into the customer's bot.

## Security

- Never commit BotFather tokens, BB API keys, passwords, or private credentials.
- Never ask users to send BotFather tokens in public groups.
- Keep creation disabled until token handling, BB API authentication, duplicate-token checks, deployment and rollback have been tested.
- Test in a separate bot before production.

## Import

Import this repository into a dedicated **Main Maker Bot** using the BB Git import/sync feature. Do not import this repository as the customer's bot template.
