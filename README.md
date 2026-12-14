# KAP Referral Earning Bot — Standalone Source Branch

This branch contains the customer referral bot at the repository root:
- `bot.json`
- `commands/*.js`

It is intentionally separate from the Main Maker Bot source, which remains on `main`.

## Features in the source

- Referral deep links and one-time reward after the new user passes every configured force-join check
- Multiple force-join channels, with a retry path and admin diagnostic when Telegram membership verification returns an API error
- Wallet balance and referral statistics with recent referral history
- Withdrawal requests with balance reservation, approve/reject and refund on rejection
- Admin channel management, reward and minimum-withdrawal settings
- Admin statistics, broadcast and user ban/unban

## Important import limitation

Bots.Business' mobile Git Sync imports the repository's **default branch**. This source is currently on the `customer-referral-template` branch, while the repository default branch is `main` for KAP Bot Factory. Therefore this branch is a clean standalone source snapshot, but it is **not directly selectable by the standard mobile Git Sync flow** in this mixed repository.

For a future eligible deployment, first create a dedicated repository containing this branch's root files, then review the repository format and import it into a disposable test bot. Do not import the repository's `main` branch into a customer bot: it contains Main Maker commands.

## Configuration expected by the template

Set privately in the destination bot, never in GitHub:
- `admin_id`: bot owner's numeric Telegram ID
- `bot_username`: bot username without @
- `referral_reward`: optional, defaults to ₹1
- `min_withdrawal`: optional, defaults to ₹50

Add the bot as an administrator in every required channel. The bot must be able to check membership for the channels.

## Commands

User: `/start`, `/checkjoin`, `/menu`, `/balance`, `/refer`, `/referrals`, `/withdraw AMOUNT PAYMENT_DETAILS`, `/mywithdrawals`, `/help`.

Admin: `/admin`, `/addchannel @channel https://t.me/channel`, `/channels`, `/removechannel NUMBER`, `/setreward AMOUNT`, `/setminwithdraw AMOUNT`, `/stats`, `/approve REQUEST_ID`, `/reject REQUEST_ID`, `/broadcast MESSAGE`, `/ban TELEGRAM_USER_ID`, `/unban TELEGRAM_USER_ID`.

Internal callbacks: `/force_check`, `/force_check_result`, `/force_check_error`, `/join_complete`.

## Safety and testing notes

- Source code is not a verified production deployment. Run syntax and behavior tests in a disposable test environment before real users.
- A referral reward is an internal wallet credit, not an automatic UPI/bank transfer.
- Withdrawal amount is reserved when a request is submitted; rejection returns the reserved balance; approval marks it approved, and the admin must still make the actual payment.
- Payment identifiers submitted for withdrawal are stored in bot properties. Collect only what is needed and protect admin access.
- The current force-join check runs on `/start` and the explicit join-check action; it does not continuously monitor membership changes while a user is already using the bot.
- The force-join checker now has an API-error callback. It tells the user to retry and sends a bounded diagnostic to the configured admin.
- Bot Properties do not provide transaction-level guarantees for simultaneous wallet/withdrawal updates. Do not treat this template as suitable for handling significant funds without a transactional backend and concurrency tests.
- Never store BotFather tokens, BB API keys, passwords or webhook secrets in this repository.
- Check Bots.Business' current Terms and age requirements before anyone uses its service. This repository does not authorize or perform a deployment.


## Customer data isolation

Each imported customer bot has its own BB bot-property and user-property namespace, plus its own bot runtime wallet resource. Run `/setup` once from the intended owner account in a new disposable test bot. It initializes the bot owner and safe defaults. See [docs/BOT_DATA_ISOLATION.md](docs/BOT_DATA_ISOLATION.md).

**Import warning:** BB Git import deletes existing commands and uninstalls existing libraries in the destination bot. Import only into a newly created disposable test bot.
