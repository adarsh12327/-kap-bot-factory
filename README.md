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
- `/create` — guided setup: choose bot type, preview/apply one of three themes, select a plan, and review the setup summary.
- `/create_setup_summary` — review the saved setup configuration.
- `/create_cancel` — clear the current setup selection.
- `/create_save_setup` — save a prepared configuration to the user account.
- `/mysetups` — list saved configuration drafts (not deployed bots).
- `/setup_view INDEX` — open a saved setup for management.
- `/setup_theme_green`, `/setup_theme_blue`, `/setup_theme_purple` — change its theme.
- `/setup_plan_free`, `/setup_plan_premium` — change its plan (Premium requires an active Premium account).
- `/setup_delete` — request deletion confirmation; `/setup_delete_confirm` confirms; `/setup_delete_cancel` cancels.
- `/mybots` — list recorded bot entries (none are automatically created by the setup wizard).
- `/account` — plan, bot count, referral count and points.
- `/bonus` — configurable daily points claim.
- `/refer` — personal referral link and count.
- `/premium` — configured plan information.
- `/help`, `/support` — help and support contact.
- `/admin`, `/admin_stats`, `/admin_settings` — owner-only settings and statistics.
- `/admin_users` — browse the tracked user directory with pagination.
- `/admin_user ID` — inspect a tracked user profile.
- `/admin_user_search QUERY` — search tracked users by ID, first name or username.
- `/admin_ban ID` — request confirmation before restricting a user; `/admin_ban_confirm` applies it and `/admin_ban_cancel` cancels.
- `/admin_unban ID` — restore access to a restricted user.
- `/admin_setups` — owner-only overview of recently saved setup drafts.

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
- Never ask users to send BotFather tokens in public groups or ordinary chat.
- The setup wizard saves only the selected bot type, theme and plan. The owner registry tracks up to the latest 1,000 saved setup drafts and their Telegram user IDs; it is an overview, not a live bot inventory.
- The Main Maker records a bounded directory of up to 5,000 users who open `/start`, including Telegram ID, display name, username when available, plan label, join time and last-seen time. Existing users enter the directory the next time they open `/start`.
- Owner-only user management supports paginated browsing, search, profile inspection, and reversible access restrictions. Bans are enforced by access checks in the Maker's user-facing commands; they do not block a person from Telegram itself. It does not collect tokens, create a Telegram bot, deploy customer code, or assign customer admins.
- Automatic creation requires a separately designed and tested secure integration, token validation, duplicate-token protection, deployment handling and rollback.
- The nested customer template is source code; do not import the repository root into a customer bot because root `commands/` belongs to the Main Maker.
- Test code in a private development environment before any production use.
- Referral credits are internal wallet balances. Withdrawal approval does not itself transfer money; the administrator must make the actual payment separately.

## Import note

Import the repository root only into the dedicated **Main Maker Bot**. Import the customer template separately using a verified workflow that targets `templates/first-bot/` or a dedicated template repository. Do not mix the two command sets.

## Standalone customer-template source

A root-level snapshot of the first customer template is maintained on the `customer-referral-template` branch:
https://github.com/adarsh12327/-kap-bot-factory/tree/customer-referral-template

Important: the repository's default branch remains `main` for the Main Maker Bot. Bots.Business mobile Git Sync uses the repository default branch, so do not import `main` into a customer bot. A dedicated repository must be created from the customer-template branch before using the standard mobile import flow. The source branch is not a verified live deployment.

## Bot creation wizard

1. Select the first bot type: Referral Earning + Force Join.
2. Preview Green Premium, Blue Modern or Purple Royal menu layout.
3. Apply the selected theme.
4. Select Free or Premium. Premium is available only when the user's `kap_plan` property is `Premium`.
5. Review the setup summary.
6. Save the configuration draft and view it later in `/mysetups`.
7. Open a saved setup to change its theme or plan, or delete it after confirmation.

**Not implemented:** secure token intake, Telegram `getMe` validation, duplicate-token checks, customer bot creation, code deployment, rollback, and automatic customer-bot admin assignment. The wizard clearly reports that no live bot has been created. Saved setup management edits only the stored configuration draft.

Telegram reply-keyboard buttons do not support arbitrary per-button background colours. Themes therefore preview different button labels, emoji and row layouts; visual colours in a mockup cannot be enforced on a standard Telegram keyboard.
