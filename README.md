# KAP Bot Factory

Telegram bot maker project for Bots.Business (BB), maintained in GitHub.

## Architecture

- **Main Maker Bot:** root `commands/` folder.
- **Customer bot template:** `templates/first-bot/` (separate from the maker bot).
- **Initial customer bot type:** referral earning bot with multiple force-join channels, wallet, referral tracking and admin-managed withdrawals.
- **Storage:** Bots.Business built-in `User`, `Bot` properties and Resources library.
- **Expansion:** keep this first template stable; add other bot-maker templates later.

## Main Maker commands

- `/start` — registration, referral payload capture and main menu.
- `/create` — guided wizard: choose bot type, preview/apply one of three customer menu themes, and select Free or Premium plan. Secure token entry and deployment are not enabled.
- `/mybots` — saved bot records.
- `/account` — plan, bot count, referral count and points.
- `/bonus` — configurable daily points claim.
- `/refer` — personal referral link and count.
- `/premium` — configured plan information.
- `/help`, `/support` — help and support contact.
- `/admin`, `/admin_stats`, `/admin_settings` — owner-only settings and statistics.

## Customer template

The customer bot source is in `templates/first-bot/`. It includes:

- Force-join checks for a configurable list of channels.
- Referral deep links and one-time reward credit after all required channel checks pass.
- Wallet balance and referral statistics.
- Withdrawal requests with admin approval/rejection.
- Admin channel management, reward settings, minimum withdrawal, stats, broadcast and user ban/unban.

Read `templates/first-bot/README.md` for customer-bot setup, properties and commands.

## Main Maker Bot required properties

Set these in the Main Maker Bot's **Bot Properties**, not in public GitHub:

- `owner_id` — owner's numeric Telegram ID.
- `bot_username` — main maker bot username without @.
- Optional `support_username`, `daily_bonus_amount`, `referral_reward`, and `premium_plan_text`.

## Customer Bot required properties

For each customer bot, set:

- `admin_id` — that customer's numeric Telegram ID.
- `bot_username` — that customer's bot username without @.

Force-join channels, reward and minimum withdrawal can then be managed from the customer bot's admin commands.

## Security and deployment status

- Never commit BotFather tokens, BB API keys, passwords or private credentials.
- Never ask users to send BotFather tokens in public groups.
- Customer bot creation from the Main Maker is **not enabled** until the secure Bots.Business API authentication, token handling, Git import, duplicate-token checks, deployment and rollback flow have been integrated and tested.
- The nested customer template is source code; do not import the repository root into a customer bot because root `commands/` belongs to the Main Maker.
- Test on a private test bot and a separate Telegram account before production.
- Referral credits are internal wallet balances. Withdrawal approval does not itself transfer money; the administrator must make the actual payment separately.

## Import note

Import the repository root only into the dedicated **Main Maker Bot**. Import the customer template separately using a verified BB workflow that targets `templates/first-bot/` or a dedicated template repository. Do not mix the two command sets.


## Standalone customer-template source

A root-level snapshot of the first customer template is maintained on the `customer-referral-template` branch:
https://github.com/adarsh12327/-kap-bot-factory/tree/customer-referral-template

Important: the repository's default branch remains `main` for the Main Maker Bot. Bots.Business mobile Git Sync uses the repository default branch, so do not import `main` into a customer bot. A dedicated repository must be created from the customer-template branch before using the standard mobile import flow. The source branch is not a verified live deployment.


## Bot creation wizard status

The Main Maker `/create` flow now includes:
1. Select the first bot type: Referral Earning + Force Join.
2. Preview one of three customer menu layouts: Green Premium, Blue Modern, or Purple Royal.
3. Apply the selected theme.
4. Select Free or Premium (Premium is allowed only when the user's `kap_plan` property is already `Premium`).
5. Show BotFather token instructions through `@BotFather` and `/mybots`.

**Not yet implemented:** secure HTTPS token collection, token validation with Telegram `getMe`, duplicate-token protection, Bots.Business import/deployment, rollback, and automatic customer-bot admin assignment. The wizard deliberately does not request a token in ordinary chat. Do not paste tokens into Telegram messages, GitHub, or this repository.

Telegram reply-keyboard buttons do not support arbitrary per-button background colours. The three themes therefore preview different button labels, emoji, and row layouts; visual colours in a mockup cannot be enforced on a standard Telegram keyboard.
