# KAP Referral Earning Bot — Customer Template Branch

This branch is a standalone Bots.Business repository snapshot. Its root contains `bot.json` and `commands/*.js`, so it can be imported into a new customer bot without importing the Main Maker commands.

## Features

- Referral deep links and one-time rewards after successful force-join verification
- Multiple force-join channels with retry/error handling
- Wallet balance, referral statistics and recent referral history
- Daily bonus, once per UTC calendar day
- UPI ID save/update and withdrawal requests with balance reservation
- Admin approval/rejection; rejected reserved balance is returned
- Admin channel management, statistics, broadcast and ban/unban
- Green Premium, Blue Modern and Purple Royal menu label themes

## How KAP Bot Factory deploys this branch

The Main Maker clones its own accessible source bot through the native Bots.Business `BBAdmin.installBot()` method, passing the user's BotFather token and customer settings as installation options. The cloned bot starts in customer mode, then calls `Bot.importGit({ branch: "customer-referral-template", success: "/template_import_done" })` to replace the Maker commands with this branch.

The standard mobile Git Sync screen imports the repository's default branch; the BJS `Bot.importGit({ branch })` method supports an explicit branch. Do not import `main` into a customer bot because it contains Main Maker commands.

## Properties passed during installation

- `admin_id`: customer's Telegram user ID
- `bot_username`: customer's bot username without @
- `kap_theme`: `green_premium`, `blue_modern`, or `purple_royal`
- `kap_plan`: selected Free/Premium plan
- `kap_customer_mode`: temporary flag used by the cloned Maker `/start` command
- `referral_reward`: default ₹1
- `daily_bonus`: default ₹1
- `min_withdrawal`: default ₹50
- `force_channels`: starts empty

## First-time owner setup

The factory passes `admin_id` before the bot is started. The `/setup` command refuses to assign ownership to the first visitor. The owner can run `/setup` to initialize defaults, then add the bot as administrator in each force-join channel and configure channels with `/addchannel @channel https://t.me/channel`.

## User menu

Balance · Refer & Earn · Daily Bonus · Withdraw · Add UPI · My Referrals · My Withdrawals · Help.

## Admin commands

`/admin`, `/setup`, `/settheme green_premium|blue_modern|purple_royal`, `/addchannel @channel https://t.me/channel`, `/channels`, `/removechannel NUMBER`, `/setreward AMOUNT`, `/setbonus AMOUNT`, `/setminwithdraw AMOUNT`, `/stats`, `/approve REQUEST_ID`, `/reject REQUEST_ID`, `/broadcast MESSAGE`, `/ban TELEGRAM_USER_ID`, `/unban TELEGRAM_USER_ID`.

## Operational notes

- The bot must be an administrator in every force-join channel for reliable membership checks.
- Membership is checked on start and on the explicit join-check action; departures are not monitored continuously.
- Referral rewards and daily bonuses are internal wallet credits, not automatic UPI/bank payouts.
- Approval records a decision; the admin must send the actual payment separately.
- UPI IDs are personal data. Collect only what is needed and restrict admin access.
- Each customer bot has its own BB bot-property and user-property namespace and its own wallet resource scope. This is logical per-bot isolation, not a separate physical database server.
- BB Git import replaces all commands and the installed library list in the destination. Use a newly created customer bot only.
- The BB Resources runtime is built in; no Store library installation is required for `Libs.ResourcesLib`.
- BB properties and wallet operations are not a transactional financial ledger. Test concurrency and duplicate actions before using significant funds.
- Never store BotFather tokens, BB passwords, or API keys in this repository.
