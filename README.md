# KAP Referral Earning + Force Join — Customer Template

This branch is Code 2 only. It contains the commands installed in each customer's personal Telegram bot. Never merge it into or import it over the Main Maker main branch.

## Deployment architecture

- The KAP Bot Factory Main Maker is a separate bot and uses its own code from the main branch.
- The Maker calls native Bots.Business BBAdmin.installBot() with the BB Bot ID of a separate, preloaded, unprotected source bot containing this customer template.
- The customer's BotFather token is supplied to the BB installer by the Maker. The customer token is not stored in this Git repository.
- Each successful installation creates a separate Telegram bot instance with its own Bots.Business bot properties, user properties and wallet resource namespace.
- The source bot must be accessible to the configured BB account. Do not use the Main Maker bot as the customer template source.
- This branch is the source bot's code. It does not import Git at runtime and does not contain Main Maker commands.

## Properties expected from the Maker installer

- admin_id: Telegram ID of the customer who owns the new bot
- bot_username: customer's Telegram bot username without @
- kap_theme: green_premium, blue_modern, or purple_royal
- kap_plan: selected plan label (Free or Premium; plan label alone does not process payments)
- kap_template_type: referral_earning_force_join
- referral_reward: default ₹1 per verified referral
- daily_bonus: default ₹1 per day
- min_withdrawal: default ₹50
- force_channels: empty array until the owner configures channels
- kap_factory_username: Main Maker username without @
- kap_factory_request_id: Maker installation request identifier

## Owner setup

The Maker passes admin_id during installation. The first person who opens the bot does not become its owner. The configured owner should:

1. Open the customer bot and send /start.
2. Run /setup to check the initial settings.
3. Add the customer bot as an administrator in every required channel.
4. Configure each channel with /addchannel @channel https://t.me/channel.
5. Open /admin to manage rewards, channels and withdrawals.

The bot must have permission to read channel membership. If membership checks fail, verify the channel ID and bot administrator permissions.

## User menu

Balance · Refer & Earn · Daily Bonus · Withdraw · Add UPI · My Referrals · My Withdrawals · Help.

The three themes change menu labels: Green Premium, Blue Modern and Purple Royal.

## Admin commands

/admin, /setup, /settheme green_premium|blue_modern|purple_royal, /addchannel @channel https://t.me/channel, /channels, /removechannel NUMBER, /setreward AMOUNT, /setbonus AMOUNT, /setminwithdraw AMOUNT, /stats, /approve REQUEST_ID, /reject REQUEST_ID, /broadcast MESSAGE, /ban TELEGRAM_USER_ID, /unban TELEGRAM_USER_ID.

## Important operational limits

- A referral is counted once, after the referred user completes the configured channel checks. A reward of ₹0 disables wallet credit but still counts the verified referral.
- Daily bonus resets at midnight India Standard Time (UTC+05:30).
- Force-join membership is checked on /start and when the user explicitly taps the recheck button. The bot does not monitor channel departures continuously.
- Wallet credits are internal bot balances. They are not bank deposits or automatic UPI payouts.
- Withdrawal requests reserve the requested wallet amount. Admin approval records a decision only; the administrator must make the actual payment separately. Rejection returns the reserved amount.
- UPI IDs are personal data. The customer bot sends the saved UPI ID to its configured owner when a withdrawal is requested. Restrict access to the bot owner and handle payout data carefully.
- Each customer bot has its own BB bot-property and user-property namespace and its own wallet resource scope. This is logical per-bot isolation, not a separate physical database server.
- Bots.Business properties and wallet resource operations are not a transactional financial ledger. Test duplicate requests, simultaneous actions and recovery before using significant funds.
- The bot must be an administrator in every force-join channel for reliable membership checks.
- Never store BotFather tokens, BB passwords, UPI PINs, Telegram login codes or API keys in this repository.
