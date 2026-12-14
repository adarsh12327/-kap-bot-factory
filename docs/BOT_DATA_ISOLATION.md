# Customer bot data isolation

## Data boundary

Each customer bot is a separate Bots.Business bot. Its `Bot` properties and `User` properties are scoped to that destination bot, and its `Libs.ResourcesLib.userRes("balance")` resource belongs to that bot's runtime. Do not copy customer records into the Master Maker Bot.

## Property ownership

- Bot-level settings: `admin_id`, `bot_username`, `referral_reward`, `min_withdrawal`, `force_channels`, `withdraw_requests`, `total_users`, and ban flags.
- User-level settings: referral registration, referrer ID, join status, and per-user metadata.
- Wallet: the BB ResourcesLib `balance` resource in the customer bot.

## First-run setup

After importing the customer template into a disposable test bot, start it and run `/setup` from the Telegram account that should own that customer bot. The command sets `admin_id` only when it is not already configured. It applies default reward and minimum-withdrawal settings and initializes the force-channel list.

Then configure the bot username and force-join channels. Add the customer bot as an administrator in each required channel before enabling force join.

## Isolation and limitations

Different BB bot instances have separate bot property spaces and user property spaces. This is logical per-bot isolation, not a promise of a separate physical database server for every customer. BB manages the underlying storage.

The template stores withdrawal requests in one Bot property array and changes wallet balance separately. These are not transactional operations. Concurrent withdrawals can race; do not use this template to hold significant funds without transaction-safe storage and concurrency tests. Approval does not send money automatically.

## Import safety

BB Git import deletes the destination bot's existing commands and uninstalls its existing libraries. Import only into a new disposable customer test bot. Never import the Maker Bot source into a customer bot.

Official BB guide: https://help.bots.business/git/import-bot-from-git-repository
